import app from "./app.js";

const PORT = Number(process.env.PORT ?? 3001);
app.listen(PORT, "0.0.0.0", () => console.log(`Servidor de armario IA escuchando en http://localhost:${PORT}`));
