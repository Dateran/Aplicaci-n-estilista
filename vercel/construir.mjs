// Construye lo que publica Vercel en .vercel/output (Build Output API v3):
//   static/              → la app en versión web
//   functions/api.func/  → el servidor, que atiende /api/*
import { execSync } from "node:child_process";
import { cpSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";
import { join } from "node:path";

const raiz = fileURLToPath(new URL("..", import.meta.url));
const salida = join(raiz, ".vercel", "output");
const funcion = join(salida, "functions", "api.func");
const json = (ruta, datos) => writeFileSync(ruta, JSON.stringify(datos, null, 2));

rmSync(salida, { recursive: true, force: true });
mkdirSync(funcion, { recursive: true });

execSync("npx expo export --platform web --output-dir dist", { cwd: join(raiz, "app"), stdio: "inherit" });
cpSync(join(raiz, "app", "dist"), join(salida, "static"), { recursive: true });

const { build } = createRequire(join(raiz, "server", "package.json"))("esbuild");
await build({
  entryPoints: [join(raiz, "server", "src", "app.ts")],
  outfile: join(funcion, "index.js"),
  bundle: true,
  platform: "node",
  target: "node22",
  format: "cjs",
  footer: { js: "module.exports = module.exports.default;" },
});
json(join(funcion, "package.json"), { type: "commonjs" });
json(join(funcion, ".vc-config.json"), {
  runtime: "nodejs24.x",
  handler: "index.js",
  launcherType: "Nodejs",
  shouldAddHelpers: false,
  supportsResponseStreaming: true, // las respuestas normales no pueden pasar de 4,5 MB
  maxDuration: 300, // el probador puede tardar más de un minuto
});

json(join(salida, "config.json"), {
  version: 3,
  routes: [
    { src: "^/_expo/static/.*$", headers: { "cache-control": "public, max-age=31536000, immutable" }, continue: true },
    { src: "^/api(?:/.*)?$", dest: "/api" },
    { handle: "filesystem" },
  ],
});
console.log("Listo: .vercel/output");
