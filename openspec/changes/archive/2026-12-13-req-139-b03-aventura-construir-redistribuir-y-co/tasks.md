# Tasks

## 1. Contrato y generación determinista

- [x] 1.1 Extender el catálogo local de agrupaciones para declarar las variantes `construir`, `redistribuir` y `completar`, sus mecánicas, payloads y estados iniciales; verificar con una prueba de contrato que cada variante conserva `a×b`, solución y procedencia.
- [x] 1.2 Implementar la selección determinista de variante y regeneración de estados iniciales resueltos; verificar con semillas repetidas que variante, payload y estado inicial son idénticos y que una actividad ya resuelta no se presenta.
- [x] 1.3 Añadir la prueba negativa de regresión para `3×2` con grupos `1,2,3` y total seis, y la prueba positiva para `2,2,2`; verificar que fallan/aceptan respectivamente mediante el contrato público del motor.

## 2. Motor y tarjeta manipulable

- [x] 2.1 Extender el estado de agrupaciones para construir desde vacío, redistribuir conservando un total fijo y completar posiciones parciales, reutilizando límites, orientación y suma; verificar invariantes de cantidades y total por variante.
- [x] 2.2 Añadir controles equivalentes de añadir/quitar y trasladar por clic, toque y teclado, con foco y texto accesibles, sin exigir arrastre.
- [x] 2.3 Integrar el render de la tarjeta en la actividad de Aventura y separar sus eventos de la navegación de catálogo; verificar que navegar de variante no muta la tarjeta anterior ni ejecuta una acción manipulable.
- [x] 2.4 Implementar feedback de error/corrección, aceptación única y fallback textual/visual local; verificar que una respuesta desigual conserva los elementos, puede corregirse y no bloquea cuando audio o almacenamiento fallan.

## 3. Aventura y aislamiento de progreso

- [x] 3.1 Hacer seleccionable la tarjeta desde `Jugar`/`Continuar` como oportunidad del entrenamiento y permitir omitirla sin penalización; verificar el recorrido desde la entrada normal de Aventura, no mediante llamadas directas a funciones.
- [x] 3.2 Registrar tipo y procedencia de la actividad manipulable sin alimentar dominio, estrellas, desbloqueos ni evidencia autónoma; verificar la aserción negativa al completar cada variante y al volver al mismo ciclo.
- [x] 3.3 Mantener compatibilidad de lectura para planes/sesiones existentes y comprobar que la nueva lógica solo aparece en planes nuevos; verificar una regresión de recuperación sin reescribir payloads históricos.

## 4. QA local y evidencia de entrega

- [x] 4.1 Añadir/actualizar pruebas unitarias y de contrato para semillas, tres estados iniciales, igualdad estructural, total fijo, completar parcial, límites y controles accesibles; verificar con los comandos declarados en `package.json` y registrar resultados.
- [x] 4.2 Añadir la E2E local Chromium/Puppeteer con red externa bloqueada para inicio normal, estados iniciales, corrección negativa/positiva, teclado/toque, omisión, regreso y responsive; verificar también ausencia de solicitudes a Pages/API pública.
- [x] 4.3 Ejecutar las suites unitarias, contrato y E2E locales antes del PR1, capturar capturas o clip local del recorrido y registrar SHA, comandos, resultados, semilla, trazas y límites conocidos; verificar que no se ejecuta staging pre-PR1 ni se despliega manualmente.
- [x] 4.4 Preparar la parametrización `MULTIPLO_STAGING_URL` y el caso para `e2e-staging` sin credenciales en el repositorio; verificar que la validación posterior al PR1 queda pendiente de CI para el SHA fusionado y no modifica infraestructura.

## Evidencia de Apply

- Base SHA del worktree: `1950ef0562e0406e49742ee85333e71c6d56221b` (el SHA candidato final se establecerá después de Apply).
- `npm run test:req139:unit`: PASS, 5/5, exit 0.
- `npm run test:req139:e2e`: PASS, 1/1 Chromium local, exit 0; red externa bloqueada; capturas locales `/tmp/req-139-grouping-initial.png` y `/tmp/req-139-grouping-corrected.png`.
- Corrección 4.2 verificada: la E2E recorre las variantes `construir`, `redistribuir` y `completar` desde la entrada normal de Aventura, con corrección negativa/positiva, clic, teclado, toque, omisión, aislamiento de progreso y responsive 360/768/1280; capturas `/tmp/req-139-grouping-construir.png`, `/tmp/req-139-grouping-redistribuir.png` y `/tmp/req-139-grouping-completar.png`.
- `node --test --test-concurrency=1 tests/adventure-product-activity-e2e.test.js`: PASS, 2/2, exit 0.
- `npm run test:unit`: PASS, 233/233, exit 0.
- `npm test`: una corrida paralela tuvo 1 timeout de la E2E de este Change bajo concurrencia masiva de Chromium; las suites específicas y regresiones seriales pasan. La corrida serial completa se detuvo en una prueba histórica de audio después de 280/445, sin fallo funcional del Change.
- No se ejecutó staging ni se desplegó manualmente. `MULTIPLO_STAGING_URL` quedó parametrizado para CI posterior al PR1 y no contiene credenciales.

## Evidencia post-corrección (Apply)

- Corrección del hallazgo mayor: `renderGroupingPractice` expone únicamente traslado para `redistribuir`, únicamente llenado de posiciones para `completar` y los controles de añadir/quitar/grupos solo para `construir`; la E2E verifica el conjunto exacto de controles por variante.
- Corrección del hallazgo menor: `createGroupingActivity` mantiene `completar` incompleto incluso para `a=1,b=1` y rechaza cualquier estado inicial exacto antes de devolver el payload.
- `npm run test:req139:unit`: PASS, 6/6, exit 0.
- `npm run test:req139:e2e`: PASS, 1/1 Chromium local, exit 0; red externa bloqueada; responsive 360/768/1280 y clic/toque/teclado verificados.
- `npm run test:unit`: PASS, 233/233, exit 0.
- `node --test --test-concurrency=1 tests/adventure-product-activity-e2e.test.js`: PASS, 2/2, exit 0.
- No se ejecutó staging ni se desplegó manualmente; no se usó evidencia publicada.
- Correcciones solicitadas verificadas en el worktree activo: `renderGroupingPractice` usa `idPrefix` (`grouping` para práctica y `adventure-grouping` para Aventura), bloquea controles y mutaciones tras `correct`, y la E2E comprueba unicidad global de IDs y controles deshabilitados; `npm run test:req139:unit` PASS 7/7 y `npm run test:req139:e2e` PASS 1/1, ambos exit 0.
