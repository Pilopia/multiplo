# Tasks

## 1. Contrato y documentación del Change #4

- [x] 1.1 Actualizar `docs/MVP.md` y `docs/PRODUCT_VISION.md` para sustituir la exclusión histórica por sincronización voluntaria, manteniendo invitado, almacenamiento local y ausencia de backend; verificar que no se cambien reglas educativas ni límites de infraestructura.
- [x] 1.2 Actualizar `docs/TRACEABILITY.md` y la documentación de QA con el mapeo Request #4 → requisitos/scenarios → pruebas, incluyendo la brecha de GET histórico; verificar que cada escenario de las specs tenga una referencia.
- [x] 1.3 Definir fixtures sintéticos de perfil UUID, invitado, historial detallado/agregado, resumen versionado, eventos válidos/rechazados y sesiones; verificar que no contengan nombres, correos, tokens ni datos infantiles reales.

## 2. Transporte, validación y namespaces

- [x] 2.1 Implementar el cliente API inyectable para resumen, eventos e importación con base de producción `https://api.pilopia.com` y base local configurable; verificar con tests que no usa el endpoint legado, puerto 8100 ni secretos de servicio.
- [x] 2.2 Implementar validadores de UUID, versiones, `domainStatus`, tamaño UTF-8 de 16384 bytes, tipos de payload, enums de eventos, claves de 8–128 caracteres y campos personales prohibidos; verificar casos válidos, límites y rechazos sin llamadas de red.
- [x] 2.3 Integrar el contexto de #3 con namespaces de invitado y perfil, generación de contexto, bearer en memoria y descarte de respuestas atrasadas; verificar cambio rápido entre dos perfiles y preservación de las claves locales existentes.
- [x] 2.4 Mantener apagado por defecto el interruptor de activación de sincronización y bloquear solicitudes reales a `https://api.pilopia.com` mientras esté apagado; verificar con un mock de transporte que la selección de perfil o la confirmación adulta no emiten ninguna solicitud real ni activan tratamiento productivo.

## 3. Historial, migración y outbox

- [x] 3.1 Reutilizar `js/progression.js` y `js/learning-history.js` para construir eventos conservando primer intento, repaso, pistas y fechas UTC; verificar que no se fabrican eventos desde agregados y que las invariantes 1–10 permanecen intactas.
- [x] 3.2 Implementar migración idempotente y mapeo estable por evento/perfil, con outbox durable separada por namespace; verificar invitado, perfil A, perfil B, recarga, JSON corrupto, cuota y almacenamiento no disponible.
- [x] 3.3 Implementar importación con `consent:true`, máximo de 100 eventos y 524288 bytes totales por lote, conservación del origen, confirmación de borrado separada y resultados parciales; verificar que aceptados/duplicados se retiran, rechazados quedan revisables solo durante 90 días y una segunda importación no duplica.
- [x] 3.4 Implementar reintento acotado con la misma `idempotencyKey`, suspensión 403/423, espera 429, tratamiento de 401 y fallo de red; verificar que la práctica offline continúa y no hay bucle infinito.

## 4. Resumen, conflictos y checkpoint de sesión

- [x] 4.1 Implementar GET/PUT de resumen con `expectedVersion` entero, `domainStatus` por defecto `sin evaluar` y límite de bytes; verificar `null`, versión 0, coincidencia de `playerId/productId` con el contexto activo, publicación explícita y rechazo de payload inválido.
- [x] 4.2 Implementar reconciliación 409 conservando local/remoto, leyendo solo eventos pendientes y mostrando conflicto; verificar conservar local/adoptar remoto mediante confirmación y ausencia de last-write-wins, suma de snapshots o descarga inventada.
- [x] 4.3 Implementar persistencia y sincronización del checkpoint acotado de la sesión autorizada mediante las operaciones contractuales de `sessions`, `resume` y `checkpoint`; verificar que la red caída conserva el checkpoint local y que no se inventan idempotencia de `POST /sessions` ni versión de `PATCH checkpoint`.
- [x] 4.4 Implementar recuperación explícita del checkpoint compatible con el perfil, producto y sesión activa; verificar recarga/reanudación con mock local, rechazo de checkpoint ausente, inválido, revocado o de otro contexto, y preservación del progreso local.

## 5. UI y regresiones del juego

- [x] 5.1 Añadir superficies adultas para seleccionar sincronización/importación, consentimiento, conflicto, rechazo y estado offline sin convertirlas en pasos del juego invitado; verificar navegación y responsive en navegador local con mocks.
- [x] 5.2 Verificar que voz Fola/texto, fallos de audio o almacenamiento y práctica offline no bloquean una ronda; comprobar que tabla 1 usa `>=3/4`, tablas 2–10 usan las dos últimas tres rondas y siete factores, repaso excluido, estrellas 0–4, desbloqueos no regresivos y no existe tabla 11.
- [x] 5.3 Añadir pruebas de navegador local para cambio de perfil, respuestas atrasadas, 401/403/423/429/red, importación parcial, conflicto de resumen y viewport responsive; ejecutar con el Chromium configurado, sin asignar navegación o concurrencia al operador/human validation.

## 6. QA local y evidencia

- [x] 6.1 Si existe lockfile, ejecutar `npm ci` y preparar Fola con `npm run prepare:fola` usando `.cache/multiplo-fola-v1.1.0-audios-490.zip` y SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`, o ruta local explícita; verificar manifiesto y 490 clips sin inventar audios. Evidencia Apply: `npm ci --prefix <tmp-writable-dir> --ignore-scripts` exit 0; `npm run prepare:fola` exit 0, digest esperado, 490 clips y 25 catálogos.
- [x] 6.2 Integrar tests unitarios y de navegador en los scripts declarados y ejecutar `npm run test`, `npm run test:e2e` y, solo si corresponde tras inspeccionar scripts, `npm run test:metrics` en modo local; registrar resultados reales y fallos sin sustituirlos por PASS.
- [x] 6.3 Ejecutar validación OpenSpec nativa del Change y revisar que proposal, specs, design y tasks estén completos; registrar salida real y corregir cualquier requisito sin escenario.
- [x] 6.4 Preparar evidencia de PR con resumen, comandos/resultados, trazabilidad requisito→prueba, limitaciones de API, ausencia de red pública y capturas locales si la UI cambia; verificar que no se incluyan secretos, datos reales ni cambios de infraestructura.
