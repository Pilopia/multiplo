# Proposal

## Why

Múltiplo ya ofrece juego invitado local, pero no puede ofrecer de forma segura el acceso opcional autorizado para guardar identidad ni el acceso infantil aislado. Request #3 implementa el cliente de identidad contra la API común, manteniendo el juego gratuito sin cuenta, sin backend propio y sin sincronizar progreso en este incremento.

## What Changes

- Añadir una capa cliente reutilizable e inyectable para la API común, con mocks locales y sin llamadas a dominios públicos durante las pruebas.
- Presentar en Inicio las opciones `Jugar gratis` y `Guardar mi progreso`, sin exigir autenticación para jugar; `Guardar mi progreso` abre una única superficie con `Continuar con Google (adulto)`, `Iniciar sesión infantil` y `Recuperar acceso infantil`.
- Implementar los flujos de inicio y callback OAuth Google adulto mediante `/api/v1/auth/google/start` y `/api/v1/auth/google/callback`, con `redirectUri` exacto, validación HTTPS y de origen contra el `issuer`/host de Google esperado antes de navegar, validación de `state` a cargo del servidor usando el valor del callback, callback de una sola ejecución y limpieza temprana de la URL.
- Implementar login infantil, recuperación de cuenta y manejo uniforme de cancelación, malformaciones, 400, 401, 403, 423, 429 y errores de red.
- Mantener `accessToken` y `csrfToken` únicamente en memoria; usar cookies host-only y `credentials: include`; no guardar secretos, códigos, contraseñas ni tokens en almacenamiento, URL o logs. Usar un único marcador no secreto en `sessionStorage`, cuyos estados permitidos sean `flujo-iniciado`, `sesion-activa` y `cierre-local`; el estado `flujo-iniciado` permite correlacionar el callback de la misma pestaña sin guardar `state`.
- Implementar recuperación tras recarga con CSRF y un único refresh concurrente únicamente cuando el marcador indique una sesión activa, logout con revocación best-effort, limpieza local inmediata y bloqueo de restauración tras el cierre local.
- Implementar listado y selección explícita de perfiles adultos, selección automática únicamente del `profileId` recibido para login infantil, lista vacía sin creación de perfiles y enlace voluntario a familias.
- Aislar namespaces de invitado, usuario y perfil; incrementar la generación de contexto, abortar solicitudes anteriores y descartar respuestas tardías de generaciones previas.
- Preservar íntegramente el juego invitado, el progreso local, Fola/texto, las reglas matemáticas, la publicación independiente, Pages, DNS, workflows y base path.
- No implementar sincronización de progreso, administración familiar/escolar, backend propio, SDK de Google ni PKCE en el cliente; #4 conserva la sincronización voluntaria.

## Capabilities

### New Capabilities

- `optional-identity-and-profile-access`: identidad opcional Google adulta, acceso infantil, recuperación, sesión efímera, perfiles autorizados, aislamiento de contexto y degradación segura a invitado.

### Modified Capabilities

- `web-base-responsive-pwa`: Inicio debe ofrecer acceso opcional sin convertirlo en requisito, conservar `Jugar gratis`, mantener la experiencia ligera y permitir la nueva superficie de acceso sin alterar las vistas del juego.

## Impact

- **Frontend:** HTML/CSS/JavaScript existente, con una capa cliente de autenticación y estado de sesión en memoria; se reutilizarán assets y fallback de voz actuales. `sessionStorage` contendrá exclusivamente un marcador no secreto con estado `flujo-iniciado`, `sesion-activa` o `cierre-local`; sin marcador la aplicación permanece invitada y no emite solicitudes de autenticación.
- **API:** consumo de los contratos `/api/v1/auth/google/start`, `/auth/google/callback`, `/auth/child`, `/auth/child/recovery`, `/auth/csrf`, `/auth/refresh`, `/auth/revoke` y `/profiles`; la base URL será configurable para fixtures/mocks locales.
- **Pruebas:** fixtures sintéticos y E2E local para login adulto/infantil, callback repetido o inválido, perfiles vacíos/múltiples, recarga, doble refresh, logout con red fallida, cambios rápidos de contexto, recuperación 204 y errores HTTP/red; el juego invitado debe demostrar cero solicitudes de autenticación.
- **Seguridad y privacidad:** no se activará tratamiento real de datos infantiles ni se harán despliegues o llamadas a `api.pilopia.com`; no se modificará infraestructura, otro repositorio ni el artefacto de publicación.
- **Compatibilidad:** se conservarán las claves invitadas existentes y las invariantes de tablas 1–10, cuatro preguntas evaluables, estrellas 0–4, desbloqueos no regresivos y ausencia de tabla 11.
