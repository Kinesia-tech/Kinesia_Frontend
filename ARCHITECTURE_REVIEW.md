# Revisión de arquitectura — estado después de la reorganización

La auditoría inicial detectó capas globales sin features, páginas con demasiadas responsabilidades y ausencia de un guard para las pantallas de acceso. Estos puntos se abordaron en la reorganización del 2026-12-21.

| Requisito | Estado actual |
| --- | --- |
| Features y capas | Implementadas en `src/features/auth`, `learning` y `staff` |
| Lógica de las vistas | Formularios, filtros, cálculos, juegos y cámara separados en hooks de presentación |
| Componentes de perfiles | Identidad y resumen separados; acciones de cuenta compartidas |
| Nombres | `StudentProfilePage`, `DictionaryPage` y hooks con prefijo `use` |
| Dominio independiente de UI | Iconos, tonos, catálogos visuales y rutas separados del dominio |
| Rutas privadas y por rol | Protegidas mediante `RoleGuard` |
| Login, registro y demo con sesión | Redirigen al espacio del rol mediante `GuestGuard` |
| Axios | Configurado en `src/shared/http/httpClient.ts`; integración real pendiente |

Consulta [ARCHITECTURE.md](ARCHITECTURE.md) para conocer la estructura y las reglas actuales.

## Aspectos que siguen pendientes de la integración real

- Los repositorios continúan siendo locales. Las cuentas del prototipo aún guardan contraseñas en localStorage; reemplazar esa implementación al conectar el backend.
- Falta el contrato real de autenticación: restauración validada, vencimiento y respuesta ante una sesión expirada.
- El modo de gestión todavía usa identidades y datos de demostración. El alcance de las cuentas reales deberá validarse también en el servidor.
- Falta validar la estructura de las sesiones persistidas, además de poder leer su JSON.
- No se comprobó la regla de rewrite en la configuración remota de Amplify.

La verificación de esta reorganización se realiza mediante ESLint, TypeScript, pruebas en jsdom y build. No acredita conexión a una API real ni acceso físico a una cámara.
