# GarnachaPlaneta

Sitio web estático construido con Vite 8.

## Desarrollo con Docker

```bash
docker compose up -d
# http://localhost:5173

docker compose logs -f app   # logs
docker compose down          # detener
```

La primera vez instala dependencias automáticamente dentro del contenedor (`node:24`).

## Desarrollo sin Docker

```bash
npm install
npm run dev
```

## Build de producción

```bash
npm run build
```
