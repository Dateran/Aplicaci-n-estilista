import { createHash, timingSafeEqual } from "node:crypto";
import type { RequestHandler } from "express";

const MINIMO = 12;
const huella = (t: string) => createHash("sha256").update(t).digest();

/**
 * La web publicada la puede abrir cualquiera y cada uso de la IA gasta saldo, así que
 * pide un código (CODIGO_ACCESO). En tu PC solo se pide si lo defines en server/.env.
 */
export const exigirCodigo: RequestHandler = (req, res, next) => {
  const codigo = process.env.CODIGO_ACCESO?.trim() ?? "";
  if (!codigo && !process.env.VERCEL) return next();
  if (codigo.length < MINIMO) {
    res.status(503).json({ error: `Esta web no tiene la IA activada. No es un fallo tuyo ni tienes que escribir nada aquí: quien la administra debe añadir CODIGO_ACCESO (mínimo ${MINIMO} caracteres) en Vercel y volver a publicarla.` });
    return;
  }
  const recibido = req.get("x-codigo-acceso") ?? "";
  if (timingSafeEqual(huella(recibido), huella(encodeURIComponent(codigo)))) return next();
  res.status(401).json({ error: "El código de acceso no es correcto.", pideCodigo: true });
};
