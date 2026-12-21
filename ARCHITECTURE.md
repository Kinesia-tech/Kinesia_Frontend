# Organización del frontend

El proyecto se organiza por funcionalidades (features). Dentro de cada feature se separan las reglas, el estado, el acceso a datos y las vistas.

```text
src/
  app/
    hooks/          # Comportamiento de los layouts
    layouts/        # Estructura de navegación por rol
    pages/          # Portada y página 404
    providers/      # Inyección de repositorios
    router/         # Rutas y guards
    styles/
  features/
    auth/           # Sesión, cuentas y perfiles de todos los roles
    learning/       # Cursos, progreso, diccionario, juegos y cámara
    staff/          # Gestión de instituciones, docentes y estudiantes
  shared/
    config/
    errors/
    hooks/          # Comportamiento visual reutilizable, como useDialog
    http/           # Cliente Axios
    storage/        # Adaptador de localStorage
    types/
    ui/             # Componentes visuales independientes de las features
    utils/
  test/
```

Cada feature sigue esta estructura. Se crean solamente las carpetas que necesita:

```text
features/learning/
  domain/
    catalogs/       # Catálogos de cursos y retos de juegos
    entities/       # Tipos del negocio: curso, actividad, seña y juego
    repositories/   # Contratos para acceder a los datos
    services/       # Cálculos puros de progreso
  application/
    state/          # Contexto y provider compartidos por la feature
  infrastructure/
    repositories/   # Implementaciones de los contratos
  presentation/
    components/     # Secciones y controles visuales de la feature
    data/           # Opciones y catálogos con colores, iconos o textos de UI
    hooks/          # Estado y acciones que necesitan las vistas
    pages/          # Composición de los componentes de cada ruta
```

## Qué va en cada lugar

| Lugar | Responsabilidad | Ejemplo |
| --- | --- | --- |
| `domain` | Tipos y reglas sin React, navegación, HTTP o almacenamiento | `calculateOverallProgress` |
| `application` | Estado compartido y operaciones sobre contratos del dominio | `AuthProvider`, `ProgressProvider` |
| `infrastructure` | Leer y guardar datos mediante adaptadores | `localAuthRepository` |
| `presentation/hooks` | Formularios, filtros, temporizadores y coordinación de acciones | `useAccessForm`, `useCourses`, `useCameraPractice` |
| `presentation/components` | Mostrar datos recibidos y comunicar eventos mediante props | `StudentProfileIdentity`, `ProfileAccountActions` |
| `presentation/pages` | Componer las secciones de una pantalla | `StudentProfilePage` |
| `app` | Conectar providers, repositorios, layouts y rutas | `AppProviders`, `AppRouter` |
| `shared` | Código que puede utilizar cualquier feature | `Icon`, `useDialog`, `httpClient` |

Por ejemplo, `StudentProfilePage` obtiene los datos y acciones de `useStudentProfile`. Luego los entrega a `StudentProfileIdentity`, `StudentProgressSummary` y `ProfileAccountActions`. La página no filtra registros ni guarda el perfil directamente.

Los perfiles están en `auth` porque administran la cuenta del usuario. Sus hooks pueden consultar el estado de `learning` y `staff` para preparar los resúmenes. Los juegos y la cámara pertenecen a `learning` porque registran actividades en el mismo historial de aprendizaje.

## Reglas sencillas

- Componentes y páginas: PascalCase, con un nombre que explique su propósito (`DictionaryPage`, `StudentProfilePage`).
- Las páginas usan `export default function` para que `lazy(() => import(...))` sea directo. Los hooks y componentes reutilizables mantienen exportaciones nombradas.
- Hooks: prefijo `use` (`useDictionary`, `useEditProfileForm`). Las opciones del hook y las props del componente tienen nombres distintos.
- Importaciones internas: usar `@/` y el archivo concreto. Evitar archivos que reexporten toda una feature.
- Las vistas llaman acciones de sus hooks. Un callback sencillo como `onClick={() => selectRole(role)}` puede quedarse en la vista.
- Los condicionales de renderizado, las clases CSS y el estado visual mínimo pueden permanecer en los componentes. No se extrae un hook para cada expresión.
- Los componentes de una feature pueden consultar la capa de aplicación de otra cuando necesitan componer información. No importan sus repositorios.
- Los repositorios se inyectan en `AppProviders`. Los componentes y sus hooks no acceden directamente a Axios ni a localStorage.
- Los comentarios y textos de interfaz están en español; los nombres del código están en inglés. Comentar el motivo de una decisión, sin narrar cada línea.
- ESLint comprueba las fronteras entre capas y evita que `shared` dependa de una feature. Las importaciones relativas se restringen en estas capas para mantener las reglas verificables.

## Rutas y sesión

`AppRouter` mantiene las URLs existentes y carga las páginas mediante lazy loading. `RoleGuard` protege los espacios privados y comprueba el rol. `GuestGuard` redirige a quien ya tiene sesión cuando intenta abrir login, registro o demo. La portada sigue siendo pública.

## Estado de la integración

La aplicación sigue usando repositorios locales para conservar el funcionamiento del prototipo. El cliente Axios está en `shared/http/httpClient.ts`; conectar una API real requiere implementar repositorios HTTP con los endpoints y el contrato de sesión del backend.

## Verificación

```bash
npm run lint
npm run test
npm run build
```

El build incluye la validación TypeScript. Las pruebas cubren rutas por rol, registro y sesión local, filtros, edición de perfil, acciones de cuenta, los tres juegos y el ciclo de vida de la cámara. Las pruebas de cámara usan streams simulados; no necesitan una cámara física.
