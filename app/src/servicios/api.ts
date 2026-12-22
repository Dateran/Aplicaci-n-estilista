import Constants from "expo-constants";
import { Platform } from "react-native";
import type { Outfit, Prenda } from "../tipos";
import { dataUri } from "../tipos";
import { cargarCodigo, guardarCodigo } from "./almacen";
import { reducir } from "./foto";

// El servidor corre en el mismo PC que sirve la app, así que usamos su dirección.
// En el móvil "localhost" sería el propio teléfono; Expo nos dice la IP del PC.
function direccionDelPC() {
  if (Platform.OS === "web") return typeof window === "undefined" ? "localhost" : window.location.hostname;
  return Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
}

// Desarrollo: tu PC. Web publicada: el mismo dominio que sirve la app.
// Para usar otra dirección (obligatorio en una app de móvil publicada): EXPO_PUBLIC_API_URL
export const API_URL =
  process.env.EXPO_PUBLIC_API_URL ?? (__DEV__ ? `http://${direccionDelPC()}:3001` : "");

const SIN_CONEXION = __DEV__
  ? `No encuentro el servidor en ${API_URL}. Arráncalo en tu PC con "npm run dev" dentro de la carpeta server. Si usas el móvil, conéctalo a la misma wifi.`
  : "No hay conexión. Comprueba tu internet y prueba otra vez.";

// El componente CodigoAcceso se registra aquí para preguntar el código cuando haga falta.
type Preguntar = (incorrecto: boolean) => Promise<string | null>;
let preguntar: Preguntar | null = null;
export function alPedirCodigo(fn: Preguntar) {
  preguntar = fn;
  return () => { if (preguntar === fn) preguntar = null; };
}

// Si dos peticiones necesitan el código a la vez, solo se pregunta una.
let pregunta: Promise<string | null> | null = null;
function pedirCodigo(incorrecto: boolean) {
  pregunta ??= (preguntar?.(incorrecto) ?? Promise.resolve(null)).finally(() => { pregunta = null; });
  return pregunta;
}

// También en memoria: si el navegador no deja guardar (sin espacio o en privado), no se vuelve a pedir en cada foto.
let codigoActual: string | null = null;

async function post<T>(ruta: string, body: unknown): Promise<T> {
  const guardado = codigoActual ?? (await cargarCodigo().catch(() => null));
  let codigo = guardado;
  const cuerpo = JSON.stringify(body);
  for (;;) {
    const res = await fetch(`${API_URL}${ruta}`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        // Las cabeceras solo admiten ASCII; así el código puede llevar tildes o eñes.
        ...(codigo ? { "X-Codigo-Acceso": encodeURIComponent(codigo) } : {}),
      },
      body: cuerpo,
    }).catch(() => {
      throw new Error(SIN_CONEXION);
    });
    const json = await res.json().catch(() => null);
    if (res.status === 401 && json?.pideCodigo) {
      codigo = await pedirCodigo(!!codigo);
      if (!codigo) throw new Error("Necesitas el código de acceso para usar la IA.");
      continue;
    }
    if (codigo && codigo !== guardado) {
      codigoActual = codigo; // el servidor lo ha aceptado
      await guardarCodigo(codigo).catch(() => {});
    }
    if (res.status === 413) throw new Error("Las fotos pesan demasiado. Prueba con menos prendas.");
    if (res.status === 504) throw new Error("La IA ha tardado demasiado. Prueba otra vez.");
    if (!res.ok || !json) throw new Error(json?.error ?? `Error ${res.status}`);
    return json as T;
  }
}

export type Clasificacion = Omit<Prenda, "id" | "imagen" | "creada">;

export const clasificar = (imageBase64: string) =>
  post<Clasificacion>("/api/clasificar", { imageBase64, mediaType: "image/jpeg" });

export const pedirOutfits = (prendas: Prenda[], ocasion: string, notas?: string) =>
  post<{ outfits: Outfit[]; faltaEnArmario: string }>("/api/outfits", {
    ocasion,
    notas,
    // No mandamos las fotos: la IA combina a partir de la ficha de cada prenda.
    prendas: prendas.map(({ imagen, creada, ...resto }) => resto),
  });

// Vercel no acepta envíos de más de 4,5 MB: si las fotos se pasan, reducimos las prendas.
const MAX_FOTOS = 4_000_000;

export async function probarConjunto(personaB64: string, prendas: Prenda[]) {
  let fotos = prendas.map((p) => p.imagen);
  const peso = () => personaB64.length + fotos.reduce((n, f) => n + f.length, 0);
  for (const lado of [768, 512]) {
    if (peso() <= MAX_FOTOS) break;
    fotos = await Promise.all(fotos.map((f) => reducir(f, lado)));
  }
  return post<{ imageUrl: string; omitidas: number }>("/api/probar", {
    persona: dataUri(personaB64),
    prendas: prendas.map((p, i) => ({ imagen: dataUri(fotos[i]), zona: p.zona, descripcion: p.descripcion })),
  });
}
