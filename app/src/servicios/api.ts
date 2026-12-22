import Constants from "expo-constants";
import { Platform } from "react-native";
import type { Outfit, Prenda } from "../tipos";
import { dataUri } from "../tipos";

// El servidor corre en el mismo PC que sirve la app, así que usamos su dirección.
// En el móvil "localhost" sería el propio teléfono; Expo nos dice la IP del PC.
function direccionDelPC() {
  if (Platform.OS === "web") return typeof window === "undefined" ? "localhost" : window.location.hostname;
  return Constants.expoConfig?.hostUri?.split(":")[0] ?? "localhost";
}

// Para usar otra dirección (por ejemplo, un servidor en internet): EXPO_PUBLIC_API_URL en app/.env
export const API_URL = process.env.EXPO_PUBLIC_API_URL ?? `http://${direccionDelPC()}:3001`;

async function post<T>(ruta: string, body: unknown): Promise<T> {
  const res = await fetch(`${API_URL}${ruta}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  }).catch(() => {
    throw new Error(`No encuentro el servidor en ${API_URL}. Arráncalo en tu PC con "npm run dev" dentro de la carpeta server. Si usas el móvil, conéctalo a la misma wifi.`);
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
