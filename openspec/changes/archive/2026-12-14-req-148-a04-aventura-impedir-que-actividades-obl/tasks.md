# Tasks

## 1. Censo y contrato de transición

- [x] 1.1 Inventariar en `js/adventure-orchestrator.js`, la entrada de Aventura y los adaptadores de #138–#147 todos los callers que cambian `activityIndex`, registran evidencia o muestran `Omitir`; verificar con `rg` y dejar trazabilidad de reuse/modify/retire en el diff del Change.
- [x] 1.2 Definir y cubrir el estado común de actividad obligatoria pendiente/resuelta, reto opcional y plantilla desconocida sin modificar generadores; verificar con pruebas unitarias que la decisión no depende solo de la fase o del índice.

## 2. Bloqueo de actividades obligatorias

- [x] 2.1 Añadir primero fixtures y una prueba negativa para `warming`, `training` y `closing` que intente avanzar sin respuesta o tras error y falle contra la línea base; registrar el comando y el resultado esperado antes de implementar.
- [x] 2.2 Conectar la transición del orquestador al resultado válido de cada adaptador ya existente (producto, series, agrupaciones, patrones y memoria); verificar con pruebas unitarias que el error conserva payload/índice/evidencia y que el acierto habilita exactamente un avance.
- [x] 2.3 Retirar dentro de este Change cualquier ruta duplicada que avance o registre éxito desde `Continuar` sin resolución, solo después de demostrar por pruebas que el guard común la sustituye; verificar que no se altera historial ni checkpoint histórico.
- [x] 2.4 Añadir la prueba positiva posterior a la implementación y verificar que conserva el primer intento, limpia feedback al cambiar de actividad y no duplica evidencia ante doble acción.

## 3. Opcionalidad y salida segura

- [x] 3.1 Hacer que únicamente los retos marcados explícitamente como opcionales acepten omisión; verificar que la omisión conserva contexto, no penaliza y no altera dominio, mientras una obligatoria pendiente no puede omitirse.
- [x] 3.2 Implementar la salida segura para plantilla obligatoria desconocida, incompleta o sin validador; verificar que muestra una acción de salida/retorno, conserva estado y no fabrica actividad, respuesta, éxito ni aprendizaje.
- [x] 3.3 Añadir regresiones unitarias para payload desconocido, segunda pulsación, `Continuar` sin envío y separación de evidencia; ejecutar `npm run test:unit` o la suite acotada equivalente y conservar el resultado.

## 4. E2E de navegador y evidencia local

- [x] 4.1 Añadir un E2E desde `Jugar`/`Continuar` con Chromium/Puppeteer, acciones únicamente sobre controles visibles, red externa bloqueada y viewports de 360 px y escritorio; verificar las tres fases, error, acierto, doble avance, reto opcional y plantilla desconocida.
- [x] 4.2 Hacer que el E2E acepte `MULTIPLO_STAGING_URL` para integración posterior en `e2e-staging` sin exigir ni ejecutar `http://192.168.0.194:8101` antes de PR1; verificar localmente contra el servidor del worktree y sin solicitudes a Pages ni a `https://api.pilopia.com`.
- [x] 4.3 Ejecutar las pruebas declaradas proporcionales al Change (`npm run test:unit`, `npm run test:e2e` o suites acotadas y el comando de staging solo si existe URL autorizada), guardar comandos, resultados, SHA, capturas o clip y registrar revisión independiente; no desplegar.

## 5. Cierre de Apply/Verify

- [x] 5.1 Actualizar la trazabilidad/evidencia del Change con escenarios cubiertos, límites no probados y artefactos locales; verificar que no se afirma implementación, despliegue ni tratamiento real de datos sin evidencia.
- [x] 5.2 Ejecutar validación estricta de OpenSpec y comprobar que proposal, los tres deltas, design y tasks existen, que cada requisito tiene escenarios y que no se modificaron infraestructura, Pages, workflows ni repositorios externos.
