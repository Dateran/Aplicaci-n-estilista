# Armario IA

App multiplataforma (Android, iPhone y web) para:

1. **Armario**: haces una foto a cada prenda y la IA detecta qué es (camiseta, falda, zapatillas…), sus colores, estilo y nivel de formalidad.
2. **Combinar**: eliges una ocasión (cita, reunión, fiesta, boda…) y la IA crea conjuntos con tus prendas según la armonía de colores.
3. **Probador**: subes una foto tuya y ves el conjunto puesto, calzado incluido (lo genera un modelo de imagen).

Toda la IA pasa por **OpenRouter**: una sola clave y un solo saldo para usar modelos de Anthropic, Google, OpenAI, etc.

```
APLICACION/
├── README.md
├── vercel.json             → le dice a Vercel cómo construir el proyecto
├── vercel/                 → construir: prepara la web y el servidor para Vercel
├── app/                    → la app (Expo + React Native, TypeScript)
│   ├── App.tsx             → arranque y barra de pestañas
│   ├── assets/             → iconos y pantalla de carga
│   └── src/
│       ├── pantallas/      → Inicio, Armario, Combinar y Probador
│       ├── componentes/    → piezas reutilizables: Pantalla, Fila, Foto, Boton, Icono, Estado
│       ├── servicios/      → api (servidor), almacen (guardar datos), foto (cámara/galería), useAtras (botón atrás)
│       ├── estilos/        → tema: colores, tipografías y estilos comunes
│       └── tipos/          → tipos de datos: Prenda, Outfit, ocasiones…
└── server/                 → servidor (Node + Express) que guarda la clave y habla con la IA
    ├── .env                → tu clave de OpenRouter (no la compartas)
    └── src/
        ├── index.ts        → arranque del servidor en tu PC
        ├── app.ts          → el servidor en sí (lo usan tu PC y Vercel)
        ├── config/         → env: carga del archivo .env; acceso: código de acceso
        ├── rutas/          → ia: /api/clasificar, /api/outfits y /api/probar
        └── servicios/      → openrouter (conexión), estilista (clasificar y combinar), probador
```

Las claves de la IA **nunca** van dentro de la app: si las metes en el móvil cualquiera podría sacarlas. Por eso existe el servidor.

## Qué necesitas instalar

| Qué | Para qué | ¿Lo tienes? |
|---|---|---|
| Node.js 20 o superior | ejecutar servidor y app | ✅ ya instalado (v24) |
| Git | control de versiones | ✅ ya instalado |
| **Expo Go** (app del móvil, Play Store / App Store) | ver la app en tu teléfono | instálalo en el móvil |
| **Cuenta de OpenRouter** con algo de saldo | toda la IA (clasificar, combinar, probador) | https://openrouter.ai |

No hace falta Android Studio ni Xcode para empezar: con Expo Go basta.

## Puesta en marcha

### 1. Credenciales

1. Crea una cuenta en https://openrouter.ai y añade saldo en *Credits* (con 5 $ tienes para muchas pruebas).
2. Crea una clave en https://openrouter.ai/keys.
3. Abre `server/.env` y pégala en `OPENROUTER_API_KEY=`.

Opcionalmente puedes cambiar los modelos sin tocar código:

| Variable | Para qué | Por defecto | Alternativas |
|---|---|---|---|
| `OPENROUTER_MODEL` | clasificar fotos y crear conjuntos (debe aceptar imágenes) | `anthropic/claude-opus-5.5` | `anthropic/claude-haiku-5.5` (mucho más barato), `google/gemini-3.5-flash-lite`, `openai/gpt-5.4-mini` |
| `OPENROUTER_IMAGE_MODEL` | generar la imagen del probador | `google/gemini-3.1-flash-image` | `google/gemini-3-pro-image` (más calidad), `openai/gpt-5.4-image-2` |

La lista completa y los precios están en https://openrouter.ai/models. Clasificar una prenda envía una foto pequeña; crear conjuntos solo envía texto (no las fotos); el probador es lo más caro porque genera una imagen.

### 2. Arrancar el servidor

```powershell
cd server
npm install
npm run dev
```

Debe decir `Servidor de armario IA escuchando en http://localhost:3001`.

### 3. Arrancar la app

En otra terminal:

```powershell
cd app
npm install
npx expo start
```

- **En el navegador**: pulsa `w`.
- **En el móvil**: abre Expo Go y escanea el QR. El móvil y el PC deben estar en la misma wifi; la app encuentra sola la dirección de tu PC.

**Hacen falta las dos terminales abiertas a la vez.** Si la app dice que no encuentra el servidor:

1. Mira que la terminal del servidor siga abierta y sin errores.
2. Desde el navegador del móvil, abre `http://IP-DE-TU-PC:3001/api/salud` (la IP sale con `ipconfig`). Debe poner `{"ok":true}`.
3. Si no carga, el firewall de Windows lo está bloqueando: permite Node.js en el tipo de red que uses (privada o pública).

Para usar otra dirección, crea `app/.env` con `EXPO_PUBLIC_API_URL=http://direccion:3001`.

## Publicar en Vercel

Vercel publica la web y el servidor juntos, en la misma dirección, cada vez que subes cambios a la rama `main`.

1. En tu proyecto de Vercel, entra en **Settings → Environment Variables** y añade:

   | Nombre | Valor |
   |---|---|
   | `OPENROUTER_API_KEY` | tu clave de OpenRouter |
   | `CODIGO_ACCESO` | un código inventado por ti, de 12 caracteres o más |

   Si quieres, también `OPENROUTER_MODEL` y `OPENROUTER_IMAGE_MODEL`.
2. En **Settings → General**, *Root Directory* debe estar vacío.
3. Las variables solo se aplican al volver a publicar: **Deployments → ⋯ → Redeploy**.

La web es pública y cada uso de la IA gasta tu saldo: por eso la app pide `CODIGO_ACCESO` la primera vez en cada dispositivo. Dáselo solo a quien quieras que la use. Como protección extra, pon un límite de gasto a la clave en https://openrouter.ai/keys.

## Cómo funciona por dentro

- `server/src/servicios/openrouter.ts` → cliente de OpenRouter: chat con salida JSON forzada por esquema (validado con Zod) y generación de imágenes (`/api/v1/images`).
- `server/src/servicios/estilista.ts` → `clasificarPrenda` (foto → categoría, zona, colores con hex, estilo, formalidad 1–5) y `sugerirOutfits` (fichas del armario + ocasión → 2–4 conjuntos con explicación de colores).
- `server/src/servicios/probador.ts` → probador: manda tu foto y las de las prendas al modelo de imagen en una sola petición.
- `app/` → cuatro pestañas (Inicio, Armario, Combinar, Probador). El armario se guarda en el propio dispositivo (AsyncStorage).

## Limitaciones actuales e ideas siguientes

- El probador es generativo: la imagen puede cambiar algún detalle de la cara o de la prenda. Si pasa, prueba `google/gemini-3-pro-image`.
- El armario se guarda solo en el dispositivo; para sincronizar entre móvil y web haría falta una base de datos (p. ej. Supabase o Firebase).
- Ideas: quitar el fondo de las fotos de prendas, calendario de "qué me puse", tener en cuenta el tiempo (API meteorológica), favoritos.
- Para publicar en las tiendas: `npx eas build` (requiere cuenta de Expo; la de Apple cuesta 99 $/año y la de Google 25 $ una vez).
