# Tasks

## 1. Modelo determinista y validación de Patrones

- [x] 1.1 Identificar el catálogo, generador/payload y tarjeta actuales de Patrones y registrar cómo se preserva el generador de Series/conteo de #137; verificar que la inspección no modifica código ni infraestructura.
- [x] 1.2 Añadir el modelo explícito de `recognize-rule`, `continue-pattern` e `interior-gap`, con longitud 4/5/6 por grado, términos 1–100, paso constante, `gapIndex` y solución única; verificar contrato y reproducibilidad con semillas fijas.
- [x] 1.3 Implementar la generación de exactamente tres reglas distintas para reconocer y validar que solo una sea correcta; agregar una prueba negativa de regla ambigua y verificar regeneración determinista.
- [x] 1.4 Implementar validadores separados basados en la acción visible: regla seleccionada, término final y término interior; agregar una prueba negativa de distractor/payload manipulado y una positiva para cada variante.
- [ ] 1.5 Ejecutar la prueba negativa que demuestre el fallo previo del comportamiento solicitado y luego la prueba positiva del contrato B05; registrar ambos resultados en la evidencia de Verify sin atribuir implementación antes de ejecutar Apply.

## 2. Integración en la tarjeta y ruta de Aventura

- [x] 2.1 Integrar las tres variantes en la entrada normal `Jugar`/`Continuar` de Aventura, conservando la representación, el hueco interior y el avance único tras error y acierto; verificar que la actividad permanece fuera de dominio, estrellas y desbloqueos.
- [x] 2.2 Conectar controles visibles de clic/toque y teclado para seleccionar reglas y proponer términos; verificar nombre accesible, foco, feedback textual, ausencia de revelación anticipada y equivalencia responsive en 360 px y escritorio.
- [x] 2.3 Mantener el generador de Series/conteo, la ronda clásica, el fallback de texto/audio y la navegación invitada sin red externa; verificar regresiones existentes y que no se añaden dependencias, API ni persistencia nueva.

## 3. QA, evidencia y entrega

- [x] 3.1 Añadir pruebas unitarias/contractuales de semillas, longitudes 4/5/6, rango 1–100, paso constante, hueco interior, tres alternativas y unicidad; verificar resultados positivos y negativos con los comandos declarados del repositorio.
- [x] 3.2 Añadir y ejecutar el E2E Chromium/Puppeteer desde la entrada normal, con red externa bloqueada, que realice acciones visibles del niño, pruebe negativo antes de positivo en las tres variantes y soporte `MULTIPLO_STAGING_URL` solo para CI posterior al PR1; verificar que pre-PR1 no contacta Pages, API pública ni staging LAN.
- [ ] 3.3 Capturar o grabar el recorrido E2E y registrar SHA exacto, comandos, resultados, semillas, trazas, viewports, ausencia de solicitudes externas y cualquier limitación; verificar que la evidencia distingue prueba local pre-PR1 de `POST_PR1_E2E_PENDING`.
- [ ] 3.4 Preparar el PR con trazabilidad a Request #141, este Change, Gherkin y matriz de requisitos; solicitar revisión independiente y verificar que no se despliega ni se modifica Pages, DNS, proxy, workflows, API o infraestructura.

## Apply evidence notes

- `npm run test:req141:unit` — exit 0, 5/5 B05 contract tests.
- `npm run test:req141:e2e` — exit 0, Chromium/Puppeteer localhost-only, wrong-before-right for all three variants, 360/1280 px, external requests blocked; `POST_PR1_E2E_PENDING` remains pending.
- `npm test` — exit 0 for the full repository suite.
- Series/conteo regression: `tests/request-137-catalog-series.test.js` passes; its generator remains separate from `js/pattern-activity.js`.
- Candidate SHA is not established during Apply; task 3.3 remains unchecked until Verify binds the evidence to the immutable candidate SHA. No published evidence is claimed.
- Task 1.5 remains unchecked because the required pre-Apply negative baseline was not captured before implementation. Task 3.4 remains unchecked pending independent review/PR orchestration.
