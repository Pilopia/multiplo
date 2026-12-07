# Proposal

## Why

El juego ya conserva progreso e historial local, pero un perfil autorizado no puede respaldarlos de forma voluntaria en la API común. El incremento #4 debe añadir sincronización segura y opcional sin convertirla en requisito para jugar, mezclar invitado con perfiles, duplicar eventos ni perder datos cuando la red o la API fallen.

## What Changes

- Añadir un cliente inyectable para el contrato de progreso de `https://api.pilopia.com`, con resumen versionado, `expectedVersion`, estado de dominio no certificante y límites de serialización.
- Añadir migración y cola local durable por namespace: invitado y cada UUID de perfil permanecen aislados; los eventos conservan su origen, primer intento, pistas, fechas UTC y mapeo estable al perfil destino.
- Añadir envío explícitamente autorizado de eventos e importaciones con claves idempotentes, consentimiento, payload sin datos personales, resultados parciales y retención de rechazados para revisión.
- Añadir manejo de conflictos de resumen, revocación, 401/403/423/429, fallos transitorios y cambio de perfil sin contaminar el contexto activo ni reintentar indefinidamente.
- Mantener el juego invitado, la práctica offline, el almacenamiento local, HTML/CSS/JS, las reglas educativas, Fola y los recursos versionados; no crear backend propio ni llamar la API pública en QA.
- Sincronizar y recuperar el checkpoint de la sesión mediante las operaciones contractuales de sesiones, reanudación y checkpoint, conservando la práctica local cuando no haya red. Este Change no inventa idempotencia de `POST /sessions` ni versionado de `PATCH checkpoint`.
- Actualizar la documentación de producto afectada y preparar pruebas unitarias y de navegador local con mocks y datos sintéticos. Este Change no modifica DNS, Pages, workflows, base path, otros repositorios ni infraestructura.

## Capabilities

### New Capabilities

- `optional-progress-synchronization`: sincronización voluntaria de resumen, eventos e importación con idempotencia, privacidad, cola, conflictos y modo offline.

### Modified Capabilities

- `learning-history-local-metrics`: autoriza de forma opcional y acotada la transmisión de eventos derivados del historial cuando exista autorización explícita de privacidad y operación, manteniendo la captura, persistencia y agregación locales por defecto.

## Impact

- Código afectado: módulos existentes de progresión e historial (`js/progression.js` y `js/learning-history.js`), contexto de identidad de #3, UI de estado de sincronización y nuevos módulos ligeros de cliente API, outbox y sesiones.
- APIs: consumo local/mocked de `/api/v1/progress/{profileId}/multiplo`, `/events` e `/import`; no se añade servidor al repositorio.
- Persistencia: nuevas claves versionadas y separadas por namespace, con migración idempotente, límites de registros/bytes, expiración de pendientes y rechazados a 90 días, y conservación del origen hasta confirmación explícita de eliminación posterior a importación exitosa.
- QA y entrega: mocks locales, fixtures sintéticos, pruebas de red/offline/concurrencia y navegador local; no solicitudes a `api.pilopia.com`, navegación pública, tratamiento real de datos infantiles ni despliegue.
