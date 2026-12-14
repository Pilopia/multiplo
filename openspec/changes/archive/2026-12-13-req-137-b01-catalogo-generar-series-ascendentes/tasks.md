# Tasks

## 1. Implementación del catálogo

- [x] 1.1 Auditar los callers y el contrato actual de `js/activity-catalog.js`, y fijar la tabla de configuración de plantillas, grados, rangos de paso y apoyo; verificar que el inventario no incluye cambios fuera del Request #137.
- [x] 1.2 Separar la generación de `series-conteo` de `patrones`, generando secuencias ascendentes, descendentes y de hueco interior con plantilla, posición de hueco, solución y paso firmado explícitos; verificar cada instancia con el validador antes de devolverla.
- [x] 1.3 Ajustar el inicio según dirección, longitud y paso para mantener todos los términos entre 1 y 100; verificar límites, unicidad de hueco y solución con semillas de borde.
- [x] 1.4 Aplicar la dificultad por grado (1–2 con guía, 2–5 con pista disponible, 3–10 sin pista inicial) y verificar que el signo del paso se conserva en descendentes y que la ruta de `patrones` permanece sin cambios.

## 2. Pruebas del generador

- [x] 2.1 Añadir la prueba negativa de regresión que reproduzca una instancia con dirección, solución o posición de hueco incorrecta y verifique que el validador la rechaza; ejecutar la prueba contra la implementación previa como evidencia de que fallaba antes del cambio.
- [x] 2.2 Añadir pruebas positivas para 100 semillas por grado de series descendentes, comprobando secuencia decreciente, paso firmado, rango 1–100, hueco único, solución y rechazo de dirección/solución incorrectas; verificar también ascendente final y hueco interior.
- [x] 2.3 Añadir regresiones de patrones, determinismo y familias existentes; verificar que no cambian la plantilla de patrones, los payloads fuera de series ni la solución única de las actividades relacionadas.

## 3. Validación de experiencia y entrega

- [x] 3.1 Si la entrada normal de la aplicación expone estas actividades, añadir o actualizar una prueba E2E Chromium/Puppeteer desde el recorrido infantil real para abrir una serie ascendente, descendente y de hueco interior y observar sus términos, pista y solución; ejecutar contra el servidor local del worktree con red externa bloqueada y sin llamadas a Pages o API pública.
- [x] 3.2 Ejecutar las pruebas unitarias, de contrato y E2E locales declaradas por el repositorio que cubran el catálogo; registrar comandos, resultados, bloqueo de red, SHA candidato y cualquier evidencia de navegador requerida por el issue.
- [x] 3.3 Ejecutar `openspec validate --change "req-137-b01-catalogo-generar-series-ascendentes" --strict` y revisar trazabilidad al Request #137, los escenarios Gherkin, la ausencia de cambios de infraestructura y la revisión independiente pendiente para PR.

## Evidencia Apply

- `node --test tests/request-137-catalog-series.test.js`: 5/5, exit code 0.
- `node --test --test-concurrency=1 tests/request-137-catalog-e2e.test.js`: 1/1, exit code 0; Chromium contra servidor `127.0.0.1` del worktree, solicitudes externas bloqueadas/ausentes.
- `npm run test:unit`: 233/233, exit code 0.
- `npm run test:e2e`: 61/61, 53 suites, exit code 0; red externa bloqueada por los harnesses locales.
- `npm test`: 398 aprobadas, 35 omitidas, 0 fallidas, exit code 0.
- `openspec validate "req-137-b01-catalogo-generar-series-ascendentes" --strict`: válido, exit code 0. La forma documentada en la tarea (`--change`) no existe en esta versión del CLI; se usó el nombre posicional equivalente.
- SHA candidato: pendiente de consolidación por el coordinador; Apply no espera una SHA inmutable. No se usó evidencia publicada ni se desplegó.
- Revisión independiente y PR: pendientes de Verify/review; no se declaran completados por Apply.
