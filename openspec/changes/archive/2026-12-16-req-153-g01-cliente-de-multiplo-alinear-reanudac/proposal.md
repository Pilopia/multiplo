# Proposal

## Why

El consumidor de reanudación remota todavía construye una ruta con `sessionId`, aunque el contrato vigente de Pilopia API expone la operación bajo el perfil y producto activos. Esto produce solicitudes incompatibles con el contrato (H-API-03) y puede impedir recuperar una sesión autorizada, por lo que debe corregirse antes de la prueba integrada de staging.

## What Changes

- Ajustar únicamente el consumidor de reanudación remota en `js/progress-sync.js` para emitir `GET /api/v1/progress/{profileId}/{productId}/sessions/resume`, sin `sessionId` en la ruta.
- Alinear los parámetros de entrada y la interpretación de la respuesta con el OpenAPI vigente fijado por la evidencia del cambio.
- Mantener la URL pública de producción sin cambios (`https://api.pilopia.com`) y permitir que staging inyecte `http://192.168.0.194:8104` mediante configuración de entorno.
- Preservar la recuperación local como comportamiento de respaldo; un error o ausencia de sesión remota no borra checkpoints locales ni activa sincronización sin consentimiento.
- Añadir una prueba negativa que reproduzca la ruta anterior y una prueba positiva que exija la ruta canónica, con errores y red bloqueada en QA local.

## Capabilities

### New Capabilities

<!-- None. This change corrects an existing contract consumer. -->

### Modified Capabilities

- `optional-progress-synchronization`: la recuperación remota del checkpoint debe usar la operación contractual `sessions/resume` sin un identificador de sesión en la ruta y conservar el estado local ante fallos o ausencia remota.

## Impact

- Código: `js/progress-sync.js` y las pruebas unitarias/contractuales asociadas al cliente de progreso; posiblemente el arnés E2E local/staging si necesita observar la solicitud.
- API: solo cambia la URL que construye el consumidor para `resume`; no se modifica la API, el backend, la infraestructura ni el dominio público de producción.
- Configuración: la prueba integrada de staging debe poder inyectar el origen `http://192.168.0.194:8104` sin convertirlo en valor predeterminado.
- QA: se requiere evidencia pre-PR local con Chromium/Puppeteer, red externa bloqueada, y preparación compatible con `MULTIPLO_STAGING_URL` para la ejecución posterior al merge.
