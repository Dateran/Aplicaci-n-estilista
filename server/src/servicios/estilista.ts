import { z } from "zod";
import { chatJSON } from "./openrouter.js";

export const CATEGORIAS = [
  "camiseta",
  "camisa",
  "jersey",
  "sudadera",
  "chaqueta",
  "abrigo",
  "pantalon",
  "vaqueros",
  "falda",
  "pantalon_corto",
  "vestido",
  "zapatillas",
  "zapatos",
  "botas",
  "sandalias",
  "accesorio",
  "otro",
] as const;

const ClasificacionSchema = z.object({
  categoria: z.enum(CATEGORIAS),
  zona: z.enum(["superior", "inferior", "cuerpo_entero", "calzado", "exterior", "accesorio"]),
  colores: z.array(z.object({ nombre: z.string(), hex: z.string() })),
  estampado: z.string(),
  estilo: z.string(),
  formalidad: z.number().int(), // 1 a 5 (se ajusta después)
  temporada: z.string(),
  descripcion: z.string(),
});
export type Clasificacion = z.infer<typeof ClasificacionSchema>;

type MediaType = "image/jpeg" | "image/png" | "image/webp" | "image/gif";

/** Detecta qué prenda hay en la foto, sus colores y su estilo. */
export async function clasificarPrenda(imageBase64: string, mediaType: MediaType): Promise<Clasificacion> {
  const r = await chatJSON({
    nombre: "prenda",
    schema: ClasificacionSchema,
    maxTokens: 2000,
    system:
      "Eres un estilista experto. Analizas fotos de UNA prenda de ropa y la catalogas. " +
      "Responde siempre en español. 'zona' indica dónde se lleva la prenda. " +
      "'colores' lista de 1 a 3 colores dominantes, del más al menos presente, con un hex aproximado. " +
      "'formalidad' va de 1 (muy informal) a 5 (muy formal). 'descripcion' es una frase corta, p. ej. 'camiseta blanca básica de algodón'.",
    user: [
      { type: "image_url", image_url: { url: `data:${mediaType};base64,${imageBase64}` } },
      { type: "text", text: "Clasifica esta prenda." },
    ],
  });
  return { ...r, formalidad: Math.min(5, Math.max(1, Math.round(r.formalidad))) };
}

const OutfitsSchema = z.object({
  outfits: z.array(
    z.object({
      nombre: z.string(),
      prendaIds: z.array(z.string()),
      explicacion: z.string(),
      armoniaColor: z.string(),
    }),
  ),
  faltaEnArmario: z.string(),
});
export type Outfits = z.infer<typeof OutfitsSchema>;

export interface PrendaResumen {
  id: string;
  categoria: string;
  zona: string;
  colores: { nombre: string; hex: string }[];
  estilo: string;
  formalidad: number;
  descripcion: string;
}

/** Propone conjuntos con las prendas del armario según colores y ocasión. */
export async function sugerirOutfits(prendas: PrendaResumen[], ocasion: string, notas?: string): Promise<Outfits> {
  const resultado = await chatJSON({
    nombre: "outfits",
    schema: OutfitsSchema,
    system:
      "Eres un estilista personal. Creas conjuntos usando SOLO las prendas del armario que te dan (usa sus ids exactos). " +
      "Cada conjunto debe ser coherente: normalmente una prenda superior + una inferior (o un vestido) + calzado, y opcionalmente una prenda exterior o accesorio. " +
      "Ten en cuenta la teoría del color (complementarios, análogos, neutros, monocromático) y la formalidad adecuada para la ocasión. " +
      "Propón entre 2 y 4 conjuntos distintos. 'armoniaColor' explica en una frase por qué combinan los colores. " +
      "'faltaEnArmario' sugiere brevemente una prenda que mejoraría las opciones para esta ocasión (o cadena vacía). Responde en español.",
    user:
      `Ocasión: ${ocasion}\n` +
      (notas ? `Notas del usuario: ${notas}\n` : "") +
      `\nArmario (JSON):\n${JSON.stringify(prendas)}`,
  });
  const ids = new Set(prendas.map((p) => p.id));
  // Descartamos ids inventados por si acaso.
  resultado.outfits = resultado.outfits
    .map((o) => ({ ...o, prendaIds: o.prendaIds.filter((id) => ids.has(id)) }))
    .filter((o) => o.prendaIds.length > 0);
  return resultado;
}
