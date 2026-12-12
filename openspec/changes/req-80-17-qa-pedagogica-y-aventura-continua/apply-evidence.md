# Apply evidence — issue 80

Estado de Apply: evidencia técnica local del candidato; no certifica aprendizaje, QA lingüística integral, publicación, PR, Verify ni despliegue.

## Dependencia y límites

- Predecesor integrado: `4be680cb33b0b1cfffb3e4da4fbed187592cc139` (`Merge pull request #120 ... Ref #79`), con PR #119 de implementación como padre.
- La prueba de dependencia falla cerrado si falta el merge #120 o la entrada local de trazabilidad de #79.
- Fixtures exclusivamente sintéticos y aislados; no se usan datos infantiles, API pública, Drive, TSV ni audio nuevo. Google Fonts se aborta explícitamente en Chromium como tráfico externo.

## Artefactos

- `tests/fixtures/pedagogical-adventure-qa.js`: cuatro perfiles, semillas, objetivos, historial y dificultad.
- `tests/pedagogical-adventure-qa.js`: guard de dependencia/alcance, recorrido de tres ciclos, trazas, comparación, variedad, omisión contextual y fixtures de audio.
- `tests/pedagogical-adventure-qa.test.js`: 6 pruebas unitarias, incluyendo aserción negativa de bloqueo y determinismo.
- `tests/pedagogical-adventure-qa-e2e.test.js`: Chromium local, inicio, fases, omisión, responsive 360/768/1280 y red externa bloqueada.
- `apply-trace.json`: semillas de los 12 recorridos y muestra de traza estructurada generada por el harness.

## Resultados realizados

| Comando | Resultado |
|---|---|
| `node --test tests/pedagogical-adventure-qa.test.js` | PASS, 6/6, exit 0 |
| `node --test --test-concurrency=1 tests/pedagogical-adventure-qa-e2e.test.js` | PASS, 1/1, exit 0 |
| `npm run test:unit` | PASS, 215/215, exit 0 |
| `npm run test:e2e` | FAIL, 55/56, exit 1; fallo ajeno al Change en `tests/adaptive-practice-e2e.test.js:47` esperando `#btn-juego-other-form:not([hidden])`; el E2E de issue 80 pasa 1/1 |
| `npm test` | PASS, 334/369, 35 skips preexistentes/condicionales, 0 fallos, exit 0 |
| `openspec validate --changes req-80-17-qa-pedagogica-y-aventura-continua` | PASS, 1/1, exit 0 (CLI instalado no acepta `--change`; `--changes` es su forma equivalente) |

Revisión de alcance: `git diff --check` PASS; los cambios están limitados a fixtures/harness/tests, trazabilidad, evidencia OpenSpec y scripts de prueba. No se modifican runtime de producto, Pages, DNS, workflows, API, otros repositorios, mini me ni inventario/audio.

Corrección aplicada: la entrada `runPedagogicalQa()` ejecuta el guard de dependencia antes de construir resultados; la regresión negativa de ausencia del PR #79 pasa en unitarias y Chromium. El caso de audio disponible usa el WAV local versionado `assets/audio/acierto.wav`, mientras que el caso ausente conserva texto, controles y continuidad. Las pruebas específicas del Change, unitarias, agregado `npm test`, validación OpenSpec, consolidación de trazas y revisión de diff están realizadas. La suite E2E completa conserva un fallo ajeno al Change (`adaptive-practice-e2e.test.js:47`) y queda pendiente de su propia corrección; Verify, revisión independiente, PR, publicación y despliegue siguen fuera de esta evidencia de Apply.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]
