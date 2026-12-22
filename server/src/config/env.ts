import "dotenv/config";
// Las variables vacías en .env se tratan como no definidas (así se usan los modelos por defecto).
for (const k of ["OPENROUTER_API_KEY", "OPENROUTER_MODEL", "OPENROUTER_IMAGE_MODEL", "CODIGO_ACCESO"]) {
  if (process.env[k] === "") delete process.env[k];
}
