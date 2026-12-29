# Kinesia Frontend

Frontend construido con **React**, **TypeScript**, **Vite** y **Tailwind CSS**, configurado con **GitHub Actions (CI/CD)** y despliegue en **AWS Amplify Hosting**.

## Arquitectura

Organización por features (`auth`, `learning`, `staff`) y capas. Consulta [ARCHITECTURE.md](ARCHITECTURE.md) para ubicar componentes, hooks y repositorios.

## Desarrollo local

```bash
npm install
npm run dev
```

## Scripts disponibles

- `npm run dev` — Servidor de desarrollo con Vite
- `npm run lint` — Análisis estático con ESLint
- `npm run typecheck` — Validación de tipos TypeScript
- `npm run test` — Pruebas unitarias con Vitest
- `npm run build` — Build de producción en `dist/`

## CI/CD con GitHub Actions + AWS Amplify

- **CI** (`.github/workflows/ci.yml`): se ejecuta en `push` y `pull_request` hacia `main` y `develop` (lint, typecheck, tests y build).
- **CD** (`.github/workflows/cd.yml`): se ejecuta en `push` a `main` o manualmente (`workflow_dispatch`). Verifica el proyecto y dispara un despliegue en **AWS Amplify Hosting** usando `amplify.yml`.

### Configuración requerida en GitHub (`Settings > Secrets and variables > Actions`)

**Secrets:**

- `AWS_ACCESS_KEY_ID` — Access key de IAM con permiso `amplify:StartJob` y `amplify:GetJob`
- `AWS_SECRET_ACCESS_KEY` — Secret access key de IAM
- `AWS_REGION` — Región de AWS (ej. `us-east-1`)
- `AMPLIFY_APP_ID` — ID de tu aplicación en AWS Amplify

**Variables (opcionales):**

- `AMPLIFY_BRANCH` — Rama en Amplify (por defecto `main`)
- `VITE_API_URL` — URL pública del backend NestJS

> **Tip:** En la consola de AWS Amplify, desactiva el *Auto-build* de la rama `main` si deseas que el despliegue solo ocurra cuando pasen todas las pruebas del CI en GitHub Actions.
