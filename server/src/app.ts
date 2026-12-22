import "./config/env.js"; // primero: carga .env
import express from "express";
import cors from "cors";
import { exigirCodigo } from "./config/acceso.js";
import { rutasIA } from "./rutas/ia.js";

// La app de Express sin arrancar: index.ts la usa en tu PC y Vercel como función.
const app = express();
app.use(cors());
app.get("/api/salud", (_req, res) => res.json({ ok: true }));
app.use("/api", exigirCodigo, express.json({ limit: "25mb" }), rutasIA);

export default app;
