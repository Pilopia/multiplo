# Apply evidence — A02

Estado: evidencia técnica local del worktree durante Apply. El SHA inmutable del candidato se establece después de Apply; `c58c624179bb8545781f624a1640a651e0ea4c8c` es el `HEAD` base observado antes de consolidar estos cambios.

## Alcance y dependencia

- Change: `req-136-a02-aventura-jugar-las-actividades-oblig`.
- Dependencia: #135, contrato `multiplication-choice-v1` y payload determinista.
- Implementación: `js/adventure-product-activity.js` y `js/app.js`.
- Pruebas: `tests/adventure-product-activity.test.js` y `tests/adventure-product-activity-e2e.test.js`.
- No se modifican API, Worker/D1, Pages, DNS, proxy, workflows, staging ni specs canónicas.

## Comandos y resultados

| Comando | Resultado |
|---|---|
| `node --test tests/adventure-product-activity.test.js tests/adventure-orchestration.test.js` | PASS, 13/13, exit 0 |
| `node --test --test-concurrency=1 tests/adventure-product-activity-e2e.test.js` | PASS, 2/2, exit 0; Chromium local, red externa bloqueada |
| `npm run test:unit` | PASS, 228/228, exit 0 |
| `node --test --test-concurrency=1 tests/adventure-orchestration-e2e.test.js` | PASS, 2/2, exit 0 |
| `git diff --check` | PASS, exit 0 |
| `openspec validate --changes req-136-a02-aventura-jugar-las-actividades-oblig` | PASS, 1/1, exit 0 |

El E2E A02 usa datos sintéticos, servidor `127.0.0.1`, viewport 360×800, teclado, toque, foco, región `aria-live`, ausencia de overflow, producto en Entrenamiento y Cierre, regresión negativa de agrupaciones y bloqueo de red externa. Google Fonts se aborta explícitamente como tráfico externo permitido por el harness. Capturas locales generadas en `/tmp/a02-adventure-{initial,training,closing}-360.png`: `initial` SHA-256 `c67e3c0f4573380ca349a9656a1f488a1ecb21e16e8e3830f07f544dabc96ea2`, `training` `a9fa5d74d392fa519702b1de0f8f51c5164d5153597ebf245960dbc77431c660`, `closing` `dbd1741939ccb4993eec91b875347186d7be858dc2036278e877e2343904900b`.

`MULTIPLO_STAGING_URL` permanece reservado para la ejecución posterior a PR1; no se usa staging LAN ni servicios públicos en Apply. La evidencia post-merge queda pendiente: `POST_PR1_E2E_PENDING`.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]
