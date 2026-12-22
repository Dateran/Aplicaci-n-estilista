import { z } from "zod";

// Cliente mínimo para OpenRouter (https://openrouter.ai). Una sola clave da acceso
// a todos los modelos; aquí usamos los de Google (Gemini) para todo.
const BASE = "https://openrouter.ai/api/v1";

export const MODELOS = {
  // Clasificar fotos y crear conjuntos: tiene que aceptar imágenes y salida JSON.
  texto: () => process.env.OPENROUTER_MODEL ?? "google/gemini-3.8-flash",
  // Probador: tiene que generar imágenes.
  imagen: () => process.env.OPENROUTER_IMAGE_MODEL ?? "google/gemini-3.1-flash-image",
};

function cabeceras() {
  const key = process.env.OPENROUTER_API_KEY;
  if (!key) throw new Error(`Falta la clave de OpenRouter: añade OPENROUTER_API_KEY en ${process.env.VERCEL ? "las variables de entorno de Vercel" : "server/.env"}`);
  return {
    Authorization: `Bearer ${key}`,
    "Content-Type": "application/json",
    "X-Title": "Armario IA", // nombre de la app en tu panel de OpenRouter
  };
}

async function llamar(ruta: string, body: unknown) {
  const res = await fetch(`${BASE}${ruta}`, { method: "POST", headers: cabeceras(), body: JSON.stringify(body) });
  const json = (await res.json().catch(() => ({}))) as any;
  if (!res.ok || json.error) {
    const msg = json.error?.message ?? `Error ${res.status} de OpenRouter`;
    if (res.status === 401) throw new Error("La clave de OpenRouter no es válida (OPENROUTER_API_KEY).");
    if (res.status === 402) throw new Error("No te queda saldo en OpenRouter: recarga créditos en openrouter.ai/credits.");
    throw new Error(msg);
  }
  return json;
}

/** Convierte un esquema Zod en JSON Schema "estricto" (todos los objetos cerrados). */
function esquemaEstricto(schema: z.ZodType): object {
  const js = z.toJSONSchema(schema) as Record<string, unknown>;
  delete js.$schema;
  const cerrar = (n: any) => {
    if (n && typeof n === "object") {
      // Algunos proveedores rechazan límites numéricos en modo estricto; los validamos después.
      delete n.minimum;
      delete n.maximum;
      if (n.type === "object") {
        n.additionalProperties = false;
        n.required = Object.keys(n.properties ?? {});
      }
      Object.values(n).forEach(cerrar);
    }
  };
  cerrar(js);
  return js;
}

export type Contenido =
  | string
  | ({ type: "text"; text: string } | { type: "image_url"; image_url: { url: string } })[];

/** Pide al modelo de texto una respuesta JSON que cumpla `schema` y la valida. */
export async function chatJSON<T>(opts: {
  nombre: string;
  schema: z.ZodType<T>;
  system: string;
  user: Contenido;
}): Promise<T> {
  const json = await llamar("/chat/completions", {
    model: MODELOS.texto(),
    // Gemini piensa antes de responder y eso cuenta en el límite: pensar poco y dejar margen.
    max_tokens: 8000,
    reasoning: { effort: "low" },
    messages: [
      { role: "system", content: opts.system },
      { role: "user", content: opts.user },
    ],
    response_format: {
      type: "json_schema",
      json_schema: { name: opts.nombre, strict: true, schema: esquemaEstricto(opts.schema) },
    },
    // Solo usar proveedores que respeten el formato JSON pedido.
    provider: { require_parameters: true },
  });
  if (json.choices?.[0]?.finish_reason === "length") throw new Error("La respuesta de la IA se ha cortado. Prueba otra vez.");
  const texto: string = json.choices?.[0]?.message?.content ?? "";
  // Por si algún modelo envuelve el JSON en ```json ... ```
  const limpio = texto.replace(/^\s*```(?:json)?\s*/i, "").replace(/\s*```\s*$/, "");
  let datos: unknown;
  try {
    datos = JSON.parse(limpio);
  } catch {
    throw new Error("La IA no devolvió un JSON válido. Prueba otra vez u otro modelo.");
  }
  const r = opts.schema.safeParse(datos);
  if (!r.success) throw new Error("La respuesta de la IA no tiene el formato esperado. Prueba otra vez u otro modelo.");
  return r.data;
}

/** Genera una imagen a partir de un texto y unas imágenes de referencia (data URIs). Devuelve un data URI o URL. */
export async function generarImagen(prompt: string, referencias: string[]): Promise<string> {
  const json = await llamar("/images", {
    model: MODELOS.imagen(),
    prompt,
    input_references: referencias.map((url) => ({ type: "image_url", image_url: { url } })),
    aspect_ratio: "3:4",
    n: 1,
  });
  const img = json.data?.[0];
  if (img?.b64_json) return `data:${img.media_type ?? "image/png"};base64,${img.b64_json}`;
  if (img?.url) return img.url;
  throw new Error("El modelo de imagen no devolvió ninguna imagen.");
}
