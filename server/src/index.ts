import "./config/env.js"; // primero: carga .env
import express from "express";
import cors from "cors";
import { rutasIA } from "./rutas/ia.js";

const app = express();
app.use(cors());
app.use(express.json({ limit: "25mb" }));

app.get("/api/salud", (_req, res) => res.json({ ok: true }));
app.use("/api", rutasIA);

const PORT = Number(process.env.PORT ?? 3001);
app.listen(PORT, "0.0.0.0", () => console.log(`Servidor de armario IA escuchando en http://localhost:${PORT}`));
