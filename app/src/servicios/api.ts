import type { Outfit, Prenda } from "../tipos";
import { dataUri } from "../tipos";

// En el móvil "localhost" es el propio teléfono: pon aquí la IP de tu PC
// (ipconfig -> "Dirección IPv4"), o define EXPO_PUBLIC_API_URL en app/.env
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? "http://localhost:3001";

async function post<T>(ruta: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${ruta}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error("No hay conexión con el servidor. Comprueba que está arrancado y que estás en la misma wifi.");
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json.error ?? `Error ${res.status}`);
  return json as T;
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

export const probarConjunto = (personaB64: string, prendas: Prenda[]) =>
  post<{ imageUrl: string; omitidas: number }>("/api/probar", {
    persona: dataUri(personaB64),
    prendas: prendas.map((p) => ({ imagen: dataUri(p.imagen), zona: p.zona, descripcion: p.descripcion })),
  });
