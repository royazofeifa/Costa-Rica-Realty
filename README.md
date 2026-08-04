# Costa Rica Realty

Plataforma de propiedades con dos partes separadas:

- `frontend/`: sitio publico estatico para GitHub Pages.
- aplicacion Next.js en la raiz: backend, API y panel administrativo que puede ejecutarse desde un disco externo.

## Desarrollo local

```bash
pnpm install
pnpm dev
```

Abre `http://localhost:3000/es`.

La API publica de solo lectura queda disponible en:

```text
GET /api/properties
GET /api/properties/:slug
```

Configura `PUBLIC_FRONTEND_ORIGINS` con los origenes autorizados. La API no permite escrituras; la administracion sigue protegida por sesion.

## Frontend en GitHub Pages

```bash
cd frontend
npm install
VITE_API_URL=http://localhost:3000 npm run dev
```

El workflow `.github/workflows/deploy-pages.yml` compila y publica `frontend/` cuando los cambios llegan a `main`. Antes de activarlo, crea estas variables del repositorio en **Settings > Secrets and variables > Actions > Variables**:

```text
VITE_API_URL=https://URL-PUBLICA-DEL-BACKEND
VITE_ADMIN_URL=https://URL-PUBLICA-DEL-BACKEND/es/admin/login
```

El backend debe exponerse mediante HTTPS con un tunel o proxy seguro. No uses una direccion `localhost` en las variables de GitHub.

## Administracion

El panel esta en `/es/admin`. Configura estas variables:

```env
ADMIN_USERNAME=RALEX1914
ADMIN_PASSWORD=tu_clave
AUTH_SECRET=una_clave_larga_aleatoria
```

Desde el formulario puedes:

- Cargar maximo 10 fotos por propiedad.
- Pegar URLs de fotos existentes.
- Escoger portada entre las fotos ya guardadas.
- Agregar un enlace opcional de YouTube.
- Traducir contenido desde espanol si configuras OpenAI.

## Opcion alternativa: Vercel + Supabase

1. Crea un proyecto en Supabase.
2. Ejecuta `data/supabase-postgres-schema.sql` en el SQL Editor de Supabase. Esto crea tablas, politicas y el bucket publico `property-photos`.
3. Opcional: ejecuta `data/supabase-seed.sql` para cargar ejemplos.
4. Sube el proyecto a GitHub.
5. Importa el repositorio en Vercel como proyecto Next.js.
6. Agrega estas variables en Vercel:

```env
ADMIN_USERNAME=RALEX1914
ADMIN_PASSWORD=tu_clave
AUTH_SECRET=una_clave_larga_aleatoria
SUPABASE_URL=https://tu-proyecto.supabase.co
SUPABASE_SERVICE_ROLE_KEY=tu_service_role_key
SUPABASE_STORAGE_BUCKET=property-photos
EXCHANGE_RATE_CRC_PER_USD=520
```

La clave `SUPABASE_SERVICE_ROLE_KEY` debe quedarse solo en el servidor/Vercel. No la pongas en codigo publico ni en variables `NEXT_PUBLIC_*`.

## YouTube

El campo acepta enlaces tipo:

- `https://www.youtube.com/watch?v=VIDEO_ID`
- `https://youtu.be/VIDEO_ID`
- `https://www.youtube.com/shorts/VIDEO_ID`

Si el campo esta vacio, la pagina simplemente no muestra video.
