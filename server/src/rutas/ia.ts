import express from "express";
import { clasificarPrenda, sugerirOutfits, type PrendaResumen } from "../servicios/estilista.js";
import { probarConjunto } from "../servicios/probador.js";

export const rutasIA = express.Router();

// Ejecuta la ruta y convierte cualquier fallo en { error: "mensaje" }
const wrap =
  (fn: (req: express.Request) => Promise<unknown>) => async (req: express.Request, res: express.Response) => {
    try {
      // En trozos: así Vercel deja pasar imágenes de más de 4,5 MB.
      const texto = JSON.stringify(await fn(req));
      res.type("json");
      for (let i = 0; i < texto.length; i += 65536) res.write(texto.slice(i, i + 65536));
      res.end();
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: err instanceof Error ? err.message : String(err) });
    }
  };

// Foto de una prenda -> categoría, colores, estilo...
rutasIA.post(
  "/clasificar",
  wrap(async (req) => {
    const { imageBase64, mediaType = "image/jpeg" } = req.body ?? {};
    if (!imageBase64) throw new Error("Falta imageBase64");
    return clasificarPrenda(imageBase64, mediaType);
  }),
);

// Armario + ocasión -> conjuntos sugeridos
rutasIA.post(
  "/outfits",
  wrap(async (req) => {
    const { prendas, ocasion, notas } = req.body as { prendas: PrendaResumen[]; ocasion: string; notas?: string };
    if (!Array.isArray(prendas) || prendas.length < 2) throw new Error("Añade al menos 2 prendas al armario.");
    if (!ocasion) throw new Error("Falta la ocasión");
    return sugerirOutfits(prendas, ocasion, notas);
  }),
);

// Foto de la persona + prendas del conjunto -> imagen con el conjunto puesto
rutasIA.post(
  "/probar",
  wrap(async (req) => {
    const { persona, prendas } = req.body as {
      persona: string; // data URI
      prendas: { imagen: string; zona: string; descripcion: string }[];
    };
    if (!persona || !Array.isArray(prendas) || prendas.length === 0) throw new Error("Faltan la foto o las prendas");
    if (prendas.length > 10) throw new Error("Demasiadas prendas en un conjunto (máximo 10).");
    return { imageUrl: await probarConjunto(persona, prendas), omitidas: 0 };
  }),
);
