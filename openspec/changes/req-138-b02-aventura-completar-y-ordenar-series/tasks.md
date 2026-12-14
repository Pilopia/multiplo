# Tasks

## 1. Integración del payload en la tarjeta

- [x] 1.1 Auditar la entrada normal de Aventura, el adaptador de actividades de series y el contrato de B01 (`terms`, `answer`, `step`, `direction`, `gapIndex`); verificar con lectura de código y `node --test tests/request-137-catalog-series.test.js` que no se cambia el catálogo.
- [x] 1.2 Implementar la representación de completar usando el `gapIndex` real, la solución y la dirección del payload; verificar con pruebas unitarias un hueco final y huecos interiores en posiciones distintas de 1.
- [x] 1.3 Implementar la representación descendente desordenada con estado de términos y controles semánticos de movimiento sin arrastre; verificar límites de movimiento, orden completo y operación equivalente por teclado y toque.
- [x] 1.4 Integrar ambas variantes con el estado de respuesta existente, feedback, foco y transición única; verificar que un error conserva el intento editable y que un acierto no permite duplicar el avance.

## 2. Regresiones unitarias y de contrato

- [x] 2.1 Añadir una prueba negativa que reproduzca el comportamiento anterior (posición fija del hueco, solución/dirección incorrecta u orden descendente incompleto) y ejecutarla contra la base previa para registrar que falla antes del cambio.
- [x] 2.2 Añadir pruebas positivas de completar ascendente, completar hueco interior y ordenar descendente con el payload de B01; verificar dirección, paso firmado, solución única, error reintentable y avance único.
- [x] 2.3 Añadir regresiones del motor de preguntas, patrones y familias no relacionadas; verificar que no se alteran la semántica existente, las opciones, el primer intento, los desbloqueos ni el tratamiento de otras actividades.

## 3. E2E de navegador y accesibilidad

- [x] 3.1 Crear o actualizar la suite Chromium/Puppeteer desde la entrada normal de Aventura, con servidor local, red externa bloqueada y datos sintéticos; verificar caso negativo visible, conservación del intento, caso positivo, foco y una sola transición sin invocar funciones internas para sustituir acciones del niño.
- [x] 3.2 Verificar los controles de ordenar por teclado y toque en 360 px y escritorio, incluidos nombres accesibles, foco visible, límites y ausencia de overflow horizontal; guardar capturas locales o clip del recorrido en la evidencia del Change.
- [x] 3.3 Hacer que la prueba acepte `MULTIPLO_STAGING_URL` para el workflow `e2e-staging` posterior a PR1, sin exigir ni ejecutar `192.168.0.194:8101` antes del merge de PR1 y sin tráfico a Pages o a `https://api.pilopia.com`.

## 4. Verificación y entrega

- [x] 4.1 Ejecutar las pruebas unitarias, de contrato y E2E locales declaradas por el repositorio que cubran catálogo, motor y aventura; registrar comandos exactos, resultados, códigos de salida, bloqueo de red, semillas y artefactos visuales.
- [x] 4.2 Ejecutar `openspec validate --change "req-138-b02-aventura-completar-y-ordenar-series" --strict` o la forma posicional equivalente aceptada por el CLI; corregir cualquier incumplimiento de escenarios, trazabilidad o delta.
- [x] 4.3 Preparar el PR del Request #138 con SHA candidato, matriz de evidencia y paquete para revisión independiente; verificar que no se modificaron infraestructura, publicación, API, otros repositorios ni se desplegó. (Evidencia: `pr-evidence.md`; la aprobación externa y el SHA inmutable final quedan para coordinación posterior.)
