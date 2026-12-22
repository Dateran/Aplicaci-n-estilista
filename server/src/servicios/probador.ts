import { generarImagen } from "./openrouter.js";

export interface PrendaProbar {
  imagen: string; // data URI
  zona: string;
  descripcion: string;
}

/**
 * Probador virtual: manda a un modelo de imagen de OpenRouter la foto de la persona
 * y las fotos de las prendas, y le pide que la vista con ellas (calzado incluido).
 */
export async function probarConjunto(personaDataUri: string, prendas: PrendaProbar[]): Promise<string> {
  const lista = prendas.map((p, i) => `  - Imagen ${i + 2}: ${p.descripcion} (${p.zona.replace("_", " ")})`).join("\n");
  const prompt =
    "Virtual try-on. Image 1 is a photo of a person. The other images are clothing items:\n" +
    lista +
    "\n\nGenerate a realistic photo of the SAME person from image 1 wearing exactly these clothing items, " +
    "replacing the clothes they are wearing in those body areas. Keep the person's face, identity, body shape, skin tone, " +
    "hair, pose and the background unchanged. Reproduce each garment faithfully: same colour, pattern, fabric, cut and details. " +
    "Full-body framing, natural lighting, photorealistic. Do not add text or extra items.";
  return generarImagen(prompt, [personaDataUri, ...prendas.map((p) => p.imagen)]);
}
