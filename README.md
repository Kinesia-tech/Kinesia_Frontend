# Kinesia Frontend

## Integración real de esta entrega

El router activo está en `src/app/App.tsx`: `/` conserva la portada pública, `/login` ofrece acceso real, `/app` contiene el espacio autenticado y `/privacidad` y `/terminos` consultan documentos actuales de la API. El espacio privado se implementa en `src/features/workspace/presentation/WorkspaceApp.tsx`. Usa la API NestJS para sesión, membresías, colegios, clases, contenido y progreso. Los providers anteriores de demostración se conservan como referencia y no forman parte de la aplicación activa.

Consulta el [README de la entrega integrada](../README.md) para instalación completa, cuenta local, migraciones, API, pruebas y limitaciones. Requiere el backend activo en el puerto 3000 y PostgreSQL aislado. Con `npm run dev`, Vite sirve en 5173 y reenvía `/api`; `.env.example` deja `VITE_API_URL` vacío. Si se configura, debe apuntar a **NestJS**, nunca a FastAPI.

Para trabajar solo desde este repositorio, iniciar primero una API compatible, ejecutar `npm ci` y `npm run dev`. El navegador deberá usar un origen permitido en `CORS_ORIGINS` del backend. En producción se necesita un proxy equivalente para `/api`; `vite preview` solo sirve el build y no configura ese proxy.

La IA se muestra deshabilitada y no bloquea niveles. No se incluyen videos LSC validados: los datos vacíos y las funciones no disponibles se muestran explícitamente. Ningún error de API activa un modo demo.

La arquitectura nueva mantiene contratos en `domain/`, coordinación en `application/`, transporte HTTP en `infrastructure/` e interfaz en `presentation/`. `src/app/App.tsx` inyecta el adaptador real. Ejecutar `npm run lint`, `npm run typecheck`, `npm test` y `npm run build` antes de compartir cambios.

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
