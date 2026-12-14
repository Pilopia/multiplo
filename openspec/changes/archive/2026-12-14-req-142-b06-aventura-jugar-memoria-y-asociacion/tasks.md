# Tasks

## 1. Modelo determinista y validación de Memoria/asociación

- [x] 1.1 Identificar el catálogo, generador/payload y tarjeta actuales de actividades contextuales; registrar los puntos de entrada reutilizables de B04/B05 y verificar que la inspección no modifica código ni infraestructura.
- [x] 1.2 Añadir el modelo explícito de las relaciones `group-sum`, `sum-product` y `operation-product`, con semilla, grado, 2/3/4 pares, tarjetas ocultas y objetivos dirigidos; verificar reproducibilidad y factores 1–10 con pruebas de contrato.
- [x] 1.3 Implementar la comparación basada en las dos tarjetas visibles: rechazo negativo de una pareja incompatible sin consumir pares y aceptación positiva de una pareja compatible que queda resuelta; verificar que un payload manipulado no produce acierto por sí solo.
- [x] 1.4 Verificar que no hay duplicados ni equivalencias ambiguas por conmutatividad, que el inventario inicial no contiene pares resueltos y que los tres grados cumplen exactamente sus cantidades mediante pruebas unitarias.

## 2. Integración de la tarjeta y ruta de Aventura

- [x] 2.1 Integrar B06 en la entrada normal `Jugar`/`Continuar` con relación, grado y tarjetas ocultas visibles en texto; verificar que no se añade una quinta pregunta ni se altera la ronda clásica.
- [x] 2.2 Conectar controles de clic/toque y teclado con foco visible, revelado, confirmación y feedback textual; verificar que un par incompatible vuelve a estar disponible y que el avance queda bloqueado hasta completar todos los pares.
- [x] 2.3 Hacer idempotente la transición posterior al último par y conservar B06 fuera de dominio, estrellas, desbloqueos y sincronización; verificar una sola transición y regresiones de continuidad de Aventura.
- [x] 2.4 Mantener fallback textual/audio, invitado, almacenamiento y recursos existentes ante fallos locales; verificar que la actividad sigue jugable sin red externa ni nuevos servicios.

## 3. QA, evidencia y entrega

- [x] 3.1 Ejecutar la prueba negativa que demuestre el fallo previo del comportamiento solicitado y luego la prueba positiva del contrato B06; registrar ambos resultados sin atribuir implementación antes de Apply.
- [x] 3.2 Añadir y ejecutar el E2E Chromium/Puppeteer desde `Jugar` o `Continuar`, con incompatible antes de compatible, teclado/toque/clic, grados, responsive y acciones visibles del niño; soportar `MULTIPLO_STAGING_URL` solo para CI posterior a PR1 y bloquear red externa pre-PR1.
- [x] 3.3 Ejecutar unitarias, contractuales, E2E local y regresiones declaradas; registrar SHA exacto, comandos, resultados, semillas, trazas, viewports, ausencia de solicitudes a GitHub Pages/API pública y captura o clip del recorrido.
- [x] 3.4 Actualizar `docs/TRACEABILITY.md` y preparar el PR con Gherkin, estado `POST_PR1_E2E_PENDING`, revisión independiente y evidencia de que no se modifican Pages, DNS, proxy, workflows, API, infraestructura ni se despliega.

## Apply evidence

- Base HEAD at Apply: `9328447af44a7b75cf86d64f98e39d504013d503`.
- Working-tree diff SHA-256 (candidate content before coordinator consolidation): `e6d2f186914da080ecefbfa02e146ad83164b3ff2c15f402f062e6b9adb8c6ce`.
- `npm run test:req142:unit`: exit 0, 5/5; `npm run test:req142:e2e`: exit 0, 1/1; `node --test tests/adventure-orchestration.test.js`: exit 0, 11/11; `npm run test:req140:e2e`: exit 0, 1/1.
- `npm test`: exit 0, 432 passed, 35 skipped, 0 failed (467 tests; 450 top-level subtests), final run `/tmp/request-142-npm-test-final3.log`.
- B06 E2E seed `b06-e2e`, viewports 360×800 and 1280×800, local Chromium/Puppeteer, visible incompatible then compatible actions via touch, keyboard and click, external requests blocked except existing Google Fonts; capture `/tmp/request-142-b06-memory.png`.
- No published evidence used: `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`. Status remains `POST_PR1_E2E_PENDING`; no deployment, PR merge, independent review, Pages/DNS/proxy/workflow/API/infra changes.
