# Tasks

## 1. Preparación e inventario del Change #77

- [x] 1.1 Confirmar que el PR/resultado de #76 está integrado en la base del worktree y documentar la referencia usada; verificar con `git log`/estado local sin llamadas remotas. (`HEAD` base `307ee83`, merge de PR #114.)
- [x] 1.2 Inventariar consumidores, writers, fixtures y rutas de #75/#76 para manifiesto, matriz y reproductor; verificar que no se modifica la ruta `es-419` y registrar cualquier código sustituido antes de editarlo. (Se conserva `js/request-76-audio.js`; el nuevo adaptador está separado en `js/request-77-audio.js`.)

## 2. Importación y manifiesto pt-BR

- [x] 2.1 Extender el fixture/entrada editorial local del importador para representar los 641 recursos `pt-BR` aprobados, sin crear MP3 ficticios; verificar que cada fila conserva ID, texto, contexto, locale y provenance. (Las filas sintéticas no certifican la disponibilidad del lote real.)
- [x] 2.2 Implementar o ajustar la validación individual de `pt-BR` para decodificación, SHA-256, bytes, duración, formato y ruta, con diagnósticos por URL, ID, locale y error; verificar casos válido, ausente, corrupto y discrepante.
- [x] 2.3 Garantizar manifiesto determinista, preservación de originales e idempotencia por `locale/audio_id`; verificar reimportación equivalente sin duplicados ni sobrescritura.
- [x] 2.4 Añadir pruebas unitarias del importador y del bloqueo de transporte usando fixtures, mocks y red externa bloqueada; ejecutar el comando unitario específico y conservar salida reproducible.

## 3. Mapeo editorial y resolución local

- [x] 3.1 Conectar la matriz `pt-BR` al manifiesto local validado, manteniendo separadas las columnas `id`, `pt_BR` y `texto_pt_BR_tts_v4`; verificar que no se inventan eventos, claves o IDs.
- [x] 3.2 Implementar resolución estricta por `locale + audio_id`, incluyendo ID compartido entre `es-419` y `pt-BR`; verificar que español permanece sin cambios y que un faltante portugués no prueba otro locale.
- [x] 3.3 Conservar texto portugués, foco, navegación, modo invitado y diagnóstico exacto ante ausencia/corrupción/rechazo; verificar que no hay TTS/STT ni reintentos automáticos agresivos.
- [x] 3.4 Ejecutar las pruebas unitarias del contrato editorial portugués y una regresión del contrato español; verificar que las matrices y cadenas `es-419` no cambian.

## 4. Reproducción y cambio de idioma

- [x] 4.1 Integrar la resolución `pt-BR` con el reproductor local existente sin introducir cola, servicio externo ni reproducción concurrente; verificar un único recurso activo por solicitud.
- [x] 4.2 Cubrir el cambio de `es-419` a `pt-BR`, cancelación de audio anterior y descarte de callbacks tardíos; verificar comportamiento observable con un fixture de ID compartido.
- [x] 4.3 Implementar/ajustar la prueba E2E local en el ejecutor Chromium configurado, con red interceptada/bloqueada, viewport responsive y juego invitado funcional; registrar comando, resultado y URLs externas observadas (cero).

## 5. Retiro seguro, trazabilidad y verificación final

- [x] 5.1 Retirar únicamente ramas, fixtures o rutas de #76 que queden demostrablemente obsoletas por la resolución general `pt-BR`, conservando historia y sin eliminar consumidores activos; repetir las pruebas afectadas después del retiro. (No había ramas obsoletas: `request-76-audio.js` sigue siendo consumidor activo y sus regresiones pasan.)
- [x] 5.2 Actualizar solo los contratos OpenSpec afectados y la trazabilidad al issue #77/fragmento autorizado de #60; verificar que no se declaran #60 completo, incrementos posteriores ni #11.
- [x] 5.3 Ejecutar la suite local proporcional declarada en `package.json` (unitaria y E2E de audio/editorial), con red externa bloqueada y datos sintéticos; guardar evidencia real de comandos/resultados y corregir fallos antes de preparar PR. (`npm run test:unit`: 177/177; `npm run test:e2e`: 52/52; `npm test`: 292 pass, 35 skip, 0 fail; todos exit code 0.)
- [x] 5.4 Verificar el diff final contra los límites de infraestructura, publicación, API, otros repositorios y mini me; confirmar que no hay despliegue y preparar el PR trazable al issue #77. (`git diff --check` limpio; solo docs/JS/tests/package/OpenSpec; no se ejecutó deploy ni se tocó infraestructura.)
