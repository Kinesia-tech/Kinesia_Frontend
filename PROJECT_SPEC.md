# Kinesia Frontend — Especificación y Registro de Desarrollo

> Documento vivo del proyecto. Centraliza stack, herramientas, decisiones de arquitectura y avance para retomar trabajo rápido sin repetir contexto.

## 1. Perfil del Desarrollador y Estilo de Código

- **Perfil:** Desarrollador de software junior con muy buenas prácticas de programación.
- **Legibilidad:** El código debe ser claro, sencillo de entender y fácil de mantener, evitando sobreingeniería innecesaria.
- **Código diciente:** Nombres descriptivos y autoexplicativos para variables, funciones, componentes, props y tipos.
- **Comentarios útiles:** Incluir comentarios claros donde aporten contexto (propósito de módulos, decisiones no obvias y flujo de lógica).
- **Idioma:**
  - **Código** (archivos, componentes, funciones, variables y tipos): **inglés**.
  - **Comentarios y textos de la interfaz (UI):** **español**.

---

## 2. Stack Base

| Categoría | Tecnología | Versión / Detalle |
| --- | --- | --- |
| Tipo de app | **SPA (Single Page Application)** | Navegación cliente sin recarga completa |
| UI | React (estándar TSX/JSX) | `^19.0.0` |
| Routing SPA | React Router | `^7.x` (lazy loading + layouts + guards) |
| Cliente HTTP | Axios | `^1.x` (`src/infrastructure/http/httpClient.ts`) |
| Lenguaje | TypeScript | `~5.8.0` |
| Build / Dev | Vite | `^6.2.0` |
| Estilos | Tailwind CSS (`@tailwindcss/vite`) | `^4.0.0` |
| Testing | Vitest + Testing Library (`jsdom`) | `^3.0.9` / `^16.2.0` |
| Lint | ESLint + `typescript-eslint` + `react-hooks` | `^9.22.0` |
| Backend API | **NestJS** (`VITE_API_URL`) | Default local: `http://localhost:8000` |
| CI/CD & Hosting | GitHub Actions + AWS Amplify Hosting | Ver `.github/workflows/` y `amplify.yml` |

### Comandos de verificación
- `npm run dev` — servidor local
- `npm run lint` — ESLint (incluye reglas de frontera entre capas)
- `npm run typecheck` — validación de tipos (`tsconfig.app.json` y `tsconfig.node.json`)
- `npm run test` — pruebas con Vitest
- `npm run build` — typecheck + build de producción

---

## 3. Skills y MCPs Activos

### Skills
- **`frontend-design`**: Dirección visual, estética, tipografía y composición de interfaces.
- **`tailwind-design-system`**: Sistema de diseño, tokens semánticos, componentes y responsive en Tailwind CSS v4.
- **`vercel-react-best-practices`**: Arquitectura, rendimiento, hooks y buenas prácticas en React.
- **`vercel-react-view-transitions`**: Transiciones de rutas (`viewTransition`) y respeto por `prefers-reduced-motion`.
- **`context7-mcp`**: Consulta de documentación actualizada antes de integrar librerías/APIs.

*(Descartadas por ahora: `react` [@json-render/react], `vercel-react-native-skills`, `design-mobile-apps`.)*

### MCPs
- **`context7_context7`** (`resolve-library-id`, `query-docs`): Documentación oficial actualizada de React 19, React Router v7, Axios, Tailwind CSS v4, Vite y Vitest.
- **`playwright`**: Verificación visual, responsive, flujos interactivos, consola y red en navegador real.

---

## 4. Alcance de la Aplicación
- **Tipo de plataforma:** SPA (Single Page Application) — **solo Frontend** en esta fase (sin lógica de backend; los repositorios locales permiten explorar todas las pantallas y flujos).
- **Propósito de KINESIA:** Plataforma visual para aprender **Lengua de Señas Colombiana (LSC)** con cursos estructurados, abecedario dactilológico (27 letras incluida la Ñ), juegos interactivos, práctica guiada con cámara y espacios de gestión por rol junto a **Kino**.
- **Roles soportados:** `Estudiante`, `Profesor`, `Institución` y `Administrador global`.
- **Fuente visual:** Diseño exacto exportado de Figma (`/home/coder/Descargas/kinesia-figma`).

---

## 5. Sistema de Diseño (Tailwind CSS v4)

Definido en `src/app/styles/index.css` y `src/presentation/components/ui/styles.ts`:
- **Tipografía:** `Plus Jakarta Sans` (`400`, `500`, `600`, `700`, `800`).
- **Tokens de marca (`@theme`):**
  - `--color-kin: #0f4c81` (azul principal)
  - `--color-kin-bright: #1e88e5`
  - `--color-kin-turquoise: #00a896`
  - `--color-kin-sky: #38bdf8`
  - `--color-kin-mint: #2ec4b6`
  - `--color-kin-warn: #ffc857`
- **Assets en `public/kinesia/`:** `logo.webp`, `logo-white.webp`, `kino.webp`, `anima.webp`, `celebra.webp`, `kino-welcome.gif` (GIF Full HD 1920×1080 transparente de Kino al iniciar sesión) + `public/favicon.svg`.
- **Accesibilidad:** `.skip-link`, `:focus-visible` con anillo azul de 3px, `prefers-reduced-motion` y semántica ARIA.

---

## 6. Arquitectura y Rutas — Layered Architecture

Patrón adoptado: **Layered Architecture (Arquitectura por Capas)** con alias `@/*` → `src/*` (importaciones directas, sin barrel files) y **reglas de frontera en ESLint** (`eslint.config.js`).

### Flujo de dependencias permitido
- **`app`** *(Composition Root)*: ensambla providers (inyección de repositorios), router y estilos globales; puede importar de cualquier capa.
- **`presentation`** *(UI)*: páginas, layouts, componentes y hooks de vista → solo depende de `presentation`, `application`, `domain` y `shared`. **Nunca** importa de `infrastructure` ni `app`.
- **`application`** *(Casos de uso y estado)*: contextos y providers (`AuthProvider`, `ProgressProvider`, `StaffProvider`) → solo depende de `application`, `domain` y `shared`.
- **`domain`** *(Núcleo de negocio)*: entidades (`user`, `course`, `staffRecord`), contratos de repositorios, servicios puros (`progressCalculator`) y errores → **TypeScript puro** (sin React ni DOM).
- **`infrastructure`** *(I/O externo)*: cliente HTTP **Axios** (`httpClient.ts`), adaptador `localStorage` versionado y repositorios locales listos para conectar a NestJS → solo depende de `infrastructure`, `domain` y `shared`.
- **`shared`** *(Utilidades transversales)*: `env.ts`, `result.ts`, `cn.ts` → sin dependencias hacia capas superiores.

### Mapa de rutas SPA (`src/app/router/AppRouter.tsx`)

| Ruta | Acceso | Vista |
| --- | --- | --- |
| `/` | Pública | `LandingPage` (Portada KINESIA) |
| `/login` | Pública | `AccessPage` (Iniciar sesión / roles) |
| `/register` | Pública | `AccessPage` (Crear cuenta de estudiante) |
| `/demo` | Pública | `AccessPage` (Acceso directo a Probar demo) |
| `/student` | Rol `student` | `StudentHomePage` (Inicio, Kino, progreso y ruta) |
| `/student/courses` | Rol `student` | `CoursesPage` (Filtros por nivel y categoría) |
| `/student/courses/:courseId` | Rol `student` | `CourseDetailPage` (Actividades del curso) |
| `/student/games` | Rol `student` | `GamesPage` (Selección de juegos) |
| `/student/games/:gameId` | Rol `student` | `GamePlayPage` (`memory`, `choice`, `spelling`) |
| `/student/alphabet` | Rol `student` | `AlphabetPage` (Abecedario LSC 27 letras) |
| `/student/camera` / `/student/camera/:letter` | Rol `student` | `CameraPracticePage` (Práctica guiada con cámara) |
| `/student/profile` | Rol `student` | `ProfilePage` (Código único e historial) |
| `/teacher/courses` | Rol `teacher` | `TeacherCoursesPage` (Mis Salas/Cursos) |
| `/teacher/progress` | Rol `teacher` | `TeacherProgressPage` (Progreso General) |
| `/teacher/students` | Rol `teacher` | `TeacherStudentsPage` (Estudiantes por sala) |
| `/institution/overview` | Rol `institution` | `InstitutionOverviewPage` (Resumen) |
| `/institution/teachers` | Rol `institution` | `InstitutionTeachersPage` (Profesores y cursos) |
| `/institution/manage-teachers` | Rol `institution` | `InstitutionManageTeachersPage` (Crear/Vincular) |
| `/admin/overview` | Rol `admin` | `AdminOverviewPage` (Panel Global) |
| `/admin/institutions` | Rol `admin` | `AdminInstitutionsPage` (Colegios e Instituciones) |
| `/admin/accounts` | Rol `admin` | `AdminAccountsPage` (Cuentas y Estudiantes) |
| `*` | Cualquiera | `NotFoundPage` (404 con Kino) |

### Estándares SPA
- **Lazy loading por página** con `React.lazy` + `Suspense` (`PageLoader`).
- **Transiciones suaves** con `viewTransition` en navegación React Router v7.
- **Despliegue SPA en AWS Amplify:** Configurar regla *rewrite* (`</^[^.]+$|\.(?!(css|gif|ico|jpg|js|png|txt|svg|woff|woff2|ttf|map|json|webp)$)([^.]+$)/>` → `/index.html`, código `200`).

---

## 7. Integración con Backend NestJS (`VITE_API_URL`)
- Cliente HTTP configurado con **Axios** en `src/infrastructure/http/httpClient.ts` (`createAxiosInstance`, `createHttpClient`, `httpClient`, `HttpError`) con `baseURL = env.apiUrl` e interceptor preparado para token JWT.
- *(Pendiente: conectar los repositorios de `src/infrastructure/repositories/` a los endpoints reales de NestJS cuando estén definidos.)*

---

## 8. Dependencias Adicionales Instaladas
- `react-router` (v7) — enrutamiento SPA declarativo con layouts anidados y lazy loading.
- `axios` (v1) — cliente HTTP para consumo del backend NestJS.

---

## 9. Registro de Progreso

### 2026-12-17
- Definición del enfoque con **React estándar**, perfil de código claro/diciente/comentado (código en inglés, comentarios y UI en español) y plataforma **SPA**.
- Reestructuración del repositorio en **Layered Architecture** (`app`, `presentation`, `application`, `domain`, `infrastructure`, `shared`, `test`) con alias `@/*` y reglas de frontera en `eslint.config.js`.
- Instalación de **`react-router` v7** y **`axios`** (consultando documentación oficial vía Context7 MCP).
- Migración del cliente HTTP (`src/infrastructure/http/httpClient.ts`) a **Axios** preparado para el backend en **NestJS**.
- Copia de assets oficiales de Figma (`public/kinesia/*.webp` y `public/favicon.svg`) y configuración de tokens Tailwind CSS v4 en `src/app/styles/index.css`.
- Implementación fiel 1:1 de todas las pantallas de Figma distribuidas en **Layered Architecture** y conectadas con rutas SPA reales (públicas, Estudiante, Profesor, Institución, Administrador global y 404).
- Rediseño del modal de bienvenida (`WelcomeDialog.tsx`) sin caja ni fondo detrás del oso, usando el GIF Full HD transparente (`public/kinesia/kino-welcome.gif`) ocupando ~90% de pantalla y título «Bienvenido a KINESIA».
