# Apply evidence — Request #143 B07

Estado: evidencia técnica local del worktree durante Apply. El SHA inmutable del candidato se establecerá después de Apply; el `HEAD` base observado durante la implementación se registra con `git rev-parse HEAD` al cierre.

## Alcance

- Change: `req-143-b07-aventura-encontrar-una-operacion-y-r`.
- Dependencia: #136, adaptador `multiplication-choice-v1` y estado de Aventura.
- Implementación: catálogo/generador B07, contrato puro, orquestador y tarjeta de Aventura.
- No se modifican API, Worker/D1, Pages, DNS, proxy, workflows, despliegues ni specs canónicas.

## Evidencia

| Comando | Resultado |
|---|---|
| `node --test tests/request-143-b07.test.js` | PASS, 6/6, exit 0 |
| `node --test --test-concurrency=1 tests/request-143-b07-e2e.test.js` | PASS, 1/1, exit 0; Chromium local, viewport 360 px, red externa bloqueada |
| `node --test tests/request-143-b07.test.js tests/adventure-product-activity.test.js tests/request-142-b06.test.js` | PASS, 14/14, exit 0 |
| `npm run test:unit` | PASS, 251/251, exit 0 |
| `npm test` | PASS, 439 passed, 35 skipped, 0 failed, exit 0 |
| `openspec validate --changes "req-143-b07-aventura-encontrar-una-operacion-y-r"` | PASS, 1/1, exit 0 |
| `git diff --check` | PASS, exit 0 |

Captura local: `/tmp/request-143-b07.png` (generada por E2E). La suite acepta `MULTIPLO_STAGING_URL` para CI posterior al merge, pero no se ejecutó staging en Apply.

`POST_PR1_E2E_PENDING`: la comprobación contra staging requiere el SHA fusionado por PR1 y no se presenta como evidencia de este candidato.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]

The requested `openspec validate --change ...` spelling was rejected by the installed CLI (`unknown option`); the native supported plural `--changes` command validated the same change successfully. Current pre-consolidation worktree `HEAD`: `65e5c685e48dbad5e9c36b86cb23fce0fd2a8dff`; the immutable candidate SHA remains pending consolidation.
