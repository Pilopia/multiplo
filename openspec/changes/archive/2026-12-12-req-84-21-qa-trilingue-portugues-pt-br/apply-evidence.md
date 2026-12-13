# Evidencia Apply — Request #84

## Identidad y precondición

- Change: `req-84-21-qa-trilingue-portugues-pt-br`
- Repositorio/worktree: `Pilopia/multiplo`, rama `request-84-21-qa-trilingue-portugues-pt-br`
- Base/candidato Apply: `146155b` al iniciar; la identidad final del candidato se fijará después de Apply. No se usa evidencia publicada.
- Dependencia FIFO #83: merge de implementación `e5ec39f`, merge de cierre `146155b`.
- Alcance: únicamente QA local de `pt-BR` sobre el fragmento autorizado de #61.
- Entorno: Node/Chromium local, datos sintéticos, red externa bloqueada.

## Implementación

- `tests/fixtures/request-84-qa.js`: dependencia, censo exclusivo, fixtures positivos/negativos, aislamiento sintético, validación matemática, diagnósticos de audio y mock de red.
- `tests/request-84-qa.test.js`: unitarias de contrato portugués, mezcla, `audio_id`, fases, familias, invitado, perfiles, fuentes independientes e inventario no recontado.
- `tests/request-84-qa-e2e.test.js`: Chromium local real en 360/768/1280, teclado/toque, foco, árbol DOM accesible, continuidad, mute/offline/autoplay y ausencia de tráfico externo.
- `docs/TRACEABILITY.md`: trazabilidad, Gherkin y límites de evidencia de #84.
- `package.json`: scripts `test:req84:unit` y `test:req84:e2e`.

## Comandos y resultados

Resultados reales de Apply:

| Comando | Resultado |
|---|---|
| `npm run test:req84:unit` | PASS, 6/6, exit 0 |
| `npm run test:req84:e2e` | PASS, 2/2, exit 0 |
| `npm test` | PASS, 401 tests: 366 pass, 35 skip, 0 fail, exit 0 |
| `openspec validate --changes "req-84-21-qa-trilingue-portugues-pt-br" --json` | PASS, 1/1 Change válido, exit 0 |

No se ejecutan sitios públicos, API común, Drive, TSV remoto, despliegue, producción ni inventario real de audio. Los clips reales, transporte, lector físico y observación infantil quedan fuera de esta evidencia.

## Dictamen Apply

**APTO para la QA local automatizable de #84 (`pt-BR`).** Las 6 unitarias y 2 E2E Chromium pasan con exit 0; la regresión completa pasa con exit 0 y OpenSpec valida el Change. El recorrido E2E usa la semilla `request-84-pt-BR`, viewports 360/768/1280, toque/teclado y red externa bloqueada. Este dictamen no es resultado de `es-419`/`en-US`, ni certificación de aprendizaje, producción, transporte audible completo, lector/dispositivo físico, observación infantil o despliegue.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]
