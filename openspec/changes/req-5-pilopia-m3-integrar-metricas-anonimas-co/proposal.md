# Proposal

## Why

Múltiplo ya conserva historial y agregados anónimos localmente, pero el contrato vigente de la outbox todavía está ligado al receptor legado y no define de forma completa la integración aislada con la API común. Este Change formaliza el envío opcional de deltas al destino canónico, con DTO validado, deduplicación, reintentos acotados y aislamiento de cualquier identidad de cuenta, sin bloquear el juego ni activar tráfico real durante la entrega.

## What Changes

- Documentar en `docs/MVP.md` y `docs/PRODUCT_VISION.md` que las métricas anónimas agregadas son una capacidad técnica separada de la telemetría infantil identificable; la activación operativa y jurídica permanecen fuera del alcance.
- Reutilizar `js/learning-history.js` y `js/metrics-outbox.js` para producir un único lote agregado por fecha UTC, tabla y par dirigido, conservando primer intento, pistas, reintentos, tiempo activo, retención local y límites existentes.
- Integrar un DTO estricto `schemaVersion: 1` para `POST https://api.pilopia.com/api/v1/analytics/multiplo/deltas`, con validación local de UUIDv4, fecha, contadores, operaciones, tamaño máximo y ausencia de campos extra.
- Mantener el envío deshabilitado por defecto; cuando se habilite mediante configuración autorizada, obtener y conservar el bearer anónimo exclusivamente en memoria con `credentials: 'omit'`, sin cookies, datos personales ni mezcla con progreso o identidad de cuenta.
- Tratar `202 accepted` y `duplicate` de forma idempotente; conservar el mismo `batchId` ante red/5xx/429, aplicar backoff de 5/30 segundos con tres intentos totales como máximo y detener o pausar el envío ante errores terminales, 403 o 423.
- Mantener los lotes antiguos segregados por origen y destino, sin fallback automático ni reenvío incierto al destino común, y conservar los componentes legados para rollback.
- Cubrir contratos, concurrencia de pestañas, fechas UTC, aislamiento, fallos y regresiones mediante mocks locales, datos sintéticos y navegador Chromium local; no contactar la API pública, Worker/D1 reales ni desplegar.

## Capabilities

### New Capabilities

- `anonymous-metrics-common-api`: Contrato observable del DTO, sesión anónima efímera y envío idempotente de deltas a la API común simulada localmente.

### Modified Capabilities

- `learning-history-local-metrics`: Cambia la capacidad de derivar y entregar opcionalmente lotes agregados de #5, preservando el historial local, sus invariantes UTC y la separación frente al progreso.
- `metrics-integration-operations`: Cambia el contrato de integración del cliente para usar el destino canónico de la API común sin modificar Worker/D1, Pages, infraestructura ni el receptor legado.

## Impact

- Código de frontend: `js/learning-history.js`, `js/metrics-outbox.js`, `js/app.js` y el adaptador de sesión/API anónima que corresponda al contrato existente.
- Documentación: `docs/MVP.md`, `docs/PRODUCT_VISION.md` y trazabilidad OpenSpec del issue #5.
- Pruebas: unitarias y E2E locales de outbox, DTO, IndexedDB/transacciones entre pestañas, aislamiento de credenciales, errores y no bloqueo del juego; actualización de los comandos de QA ya declarados sin introducir dependencias pesadas.
- No se modifican Worker, D1, workflows, Pages, DNS, proxy, base path, sitios históricos, otros repositorios ni el endpoint legado fuera de su conservación para rollback.
