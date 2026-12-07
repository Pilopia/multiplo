# Tasks

## 1. Contrato y agregación

- [x] 1.1 Implementar el validador/serializador del DTO v1 con claves exactas, UUIDv4, fecha UTC, límites numéricos, tamaño de 4096 bytes, operaciones únicas y sumas coherentes; verificarlo con pruebas unitarias de casos válidos e inválidos del spec `anonymous-metrics-common-api`.
- [x] 1.2 Adaptar la derivación de deltas para reutilizar `learning-history.js`, conservar primer intento, pistas, reintentos, tiempo activo, tabla/par dirigido, repaso separado y denominador `null`; verificar fechas UTC cruzando medianoche y ausencia de mezcla con progreso.
- [x] 1.3 Mantener la captura de ronda no bloqueante ante fallos de historial, almacenamiento o red; verificar que audio, navegación, juego y progreso continúan mediante regresiones unitarias y de navegador local.

## 2. Sesión anónima y outbox

- [x] 2.1 Implementar el adaptador de sesión de métricas con bearer exclusivamente en memoria, `credentials: 'omit'`, cookies intactas y fetch inyectable; verificar aislamiento frente a cuenta, perfiles y outbox de progreso con mocks sintéticos.
- [x] 2.2 Integrar la outbox existente con el destino canónico configurable para pruebas, manteniendo deshabilitado por defecto, límite de 100 lotes, retención de 7 días y separación de origen/destino; verificar que la configuración deshabilitada no crea backlog.
- [x] 2.3 Implementar ACK `202 accepted`, dedupe, backoff de 5/30 segundos, máximo de tres intentos totales y estados terminales/pausados para 409, validación permanente, 403 y 423; verificar identidad estable de `batchId` y eliminación solo tras aceptación.
- [x] 2.4 Coordinar claim/cursor mediante transacciones IndexedDB y conservar lotes inciertos sin migración automática al cambiar de destino; verificar dos pestañas/contextos, restauración de cursor y ausencia de doble envío. Corrección aplicada: la clave IndexedDB del estado/cursor se deriva del contexto invitado o perfil, con regresión E2E en `tests/metrics-outbox-e2e.test.js` que verifica que los deltas nunca cruzan historiales.

## 3. Documentación y compatibilidad

- [x] 3.1 Actualizar `docs/MVP.md` y `docs/PRODUCT_VISION.md` para distinguir métricas anónimas técnicas de telemetría infantil identificable, sin afirmar activación productiva, corte ni aprobación jurídica; verificar el diff contra D-PIL-04 y el issue #5.
- [x] 3.2 Preservar HTML, CSS, JavaScript, Fola, fallback textual, reglas pedagógicas y endpoint legado para rollback; verificar mediante tests estructurales que no se añaden framework, dependencia de audio, backend propio, IA runtime o ruta física `/multiplo/`.
- [x] 3.3 Actualizar trazabilidad y evidencia del Change con escenarios, archivos y comandos reales, sin marcar resultados no ejecutados; verificar que la matriz enlaza RF-05/RNF-06 y los escenarios de dedupe, aislamiento, offline y UTC.

## 4. QA local y cierre

- [x] 4.1 Añadir/ajustar pruebas unitarias del DTO, agregación, errores, retención, credenciales y configuración; verificar con `npm test` y el comando específico de métricas en modo local, registrando códigos y conteos reales.
- [x] 4.2 Añadir/ajustar pruebas E2E Chromium con mock localhost para ACK, reintento, dos pestañas, cruce UTC, outbox deshabilitada y continuidad del juego; verificar mediante `npm run test:e2e` y evidencia observable del executor configurado.
- [x] 4.3 Ejecutar la preparación de Fola solo con el ZIP/checksum autorizados cuando exista, además de `npm run build:pages` y las validaciones OpenSpec; verificar que no hay tráfico público, `--remote`, despliegue ni workflows remotos.
- [x] 4.4 Revisar el Change completo contra proposal, specs y design y dejar todos los resultados reproducibles en los artefactos de entrega; verificar con `openspec validate --change req-5-pilopia-m3-integrar-metricas-anonimas-co` y el estado final del CLI. Nota: la versión instalada expone `openspec validate <change>` (sin `--change`); esa forma equivalente devolvió `Change ... is valid` y el estado CLI quedó registrado en Apply.
