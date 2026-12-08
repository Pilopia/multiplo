# Tasks

La planificación de este Change está completa; la implementación y su evidencia siguen pendientes de Apply. Mantener todas las tareas sin marcar hasta ejecutar la implementación y registrar resultados reales, incluidos `npm test` y `npm run test:e2e`; no usar este artefacto para declarar el motor implementado.

## 1. Contrato y configuración adaptativa

- [x] 1.1 Inventariar los puntos actuales de generación, historial, checkpoint, pistas, refuerzo y progresión, y documentar en la implementación la integración exacta con #19; verificar que no se modifican Pages, workflows, infraestructura ni repositorios externos.
- [x] 1.2 Definir la configuración versionada de `greater_support`, `standard` y `greater_challenge`, sus frecuencias y umbrales conservadores, con parámetros marcados como pendientes de evaluación escolar; verificar que no contiene etiquetas de capacidad ni umbrales pedagógicos inventados.
- [x] 1.3 Definir el esquema local de snapshot, decisión y motivo técnico no identificable, incluyendo versión, semilla y namespace existente; verificar aislamiento entre invitado y perfiles y compatibilidad con almacenamiento ausente.

## 2. Motor determinista y evidencia

- [x] 2.1 Implementar la normalización pura de evidencia local para primer intento, errores consecutivos, ayudas, autonomía, transferencia, retención y actividad; verificar que señales ausentes no crean eventos ni inferencias.
- [x] 2.2 Implementar la selección determinista de modo, apoyo, representación y variante equivalente con fallback `standard`, sin `Math.random`, `Date.now`, DOM ni red; verificar dos ejecuciones idénticas con la misma entrada y resolución estable de empates.
- [x] 2.3 Consumir el disparador existente `consecutiveErrors` y la fase `reinforcement` de `contextual-feedback-strategy` para ofrecer representación alternativa y ejercicio equivalente no evaluable; no reimplementar la detección ni crear una ruta paralela, verificar que solo se planifica para actividades futuras y que rechazarlo no penaliza.
- [x] 2.4 Integrar el registro local de la decisión con el historial y namespace existentes sin añadir datos personales, backend, dashboard o cola transmisible; verificar persistencia opcional y continuidad en memoria ante fallo de storage.

## 3. Integración con sesión, evaluación y UX

- [x] 3.1 Conectar el motor con la planificación de sesión y checkpoint sin regenerar ni cambiar una pregunta ya presentada; verificar recuperación, cambio de perfil y conservación de la identidad de la actividad.
- [x] 3.2 Mantener el refuerzo existente como única oferta contextual, junto con repaso, primer intento, estrellas, puntuación histórica, dominio y desbloqueos fuera de la adaptación; verificar que dos errores consecutivos producen una sola oferta de refuerzo y que no existe una segunda detección o ruta paralela, además de tabla 1, tablas 2–10, siete factores, estrellas 0–4, desbloqueo no regresivo y ausencia de tabla 11.
- [x] 3.3 Integrar la presentación opcional de apoyo con controles accesibles, texto visible y Fola existente; verificar fallback textual y operación del juego invitado ante audio fallido, almacenamiento fallido o recomendación ausente.

## 4. Pruebas automatizadas locales

- [x] 4.1 Añadir pruebas unitarias sintéticas para historial insuficiente, recomendación externa ausente, modos, evidencia faltante, acierto con pista, consumo de `consecutiveErrors`, oferta única de refuerzo, rechazo de refuerzo y determinismo; registrar los nuevos archivos en el script `test:unit` de `package.json` y verificar que el comando los ejecuta.
- [x] 4.2 Añadir pruebas unitarias para repaso, empate determinista, cambio de perfil, tabla 10, aislamiento de registro y regresión de desbloqueos; verificar que la adaptación nunca altera la evaluación histórica.
- [x] 4.3 Añadir pruebas de navegador local para aceptar/omitir apoyo, una sola oferta de refuerzo, pregunta ya presentada, recarga/checkpoint, audio/storage fallidos y controles responsive; registrar los nuevos archivos en el script `test:e2e` de `package.json` y verificar que el comando los ejecuta con el Chromium configurado y sin tráfico remoto.

## 5. QA y cierre del Change

- [x] 5.1 Inspeccionar scripts y dependencias para confirmar que las validaciones no abren destinos públicos ni añaden dependencias no autorizadas; verificar `npm ci` cuando exista lockfile y preparar Fola únicamente con el ZIP exacto y checksum fijados.
- [x] 5.2 Ejecutar y registrar `npm run prepare:fola`, `npm run build:pages`, `npm test` y `npm run test:e2e`, más `npm run test:metrics` solo si el cambio toca métricas; verificar resultados reales, conteos y limitaciones sin fabricar PASS.
- [x] 5.3 Ejecutar validación oficial de OpenSpec y revisar trazabilidad de cada requisito y escenario a código/prueba; verificar que proposal, spec, design y tasks son coherentes antes de preparar el PR local.
- [x] 5.4 Preparar PR únicamente de `Pilopia/multiplo` con resumen, comandos, resultados, escenarios, archivos, trazabilidad, limitaciones y capturas locales de UI cuando aplique; verificar que no contiene despliegue, cambios de infraestructura ni tráfico remoto.
