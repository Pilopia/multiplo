# Apply evidence

Change: `req-152-d01-aventura-recuperar-intentos-y-ejerci`

## Technical checks

- `npm run test:req152:unit` — exit 0, 18 tests passed.
- `npm run test:unit` — exit 0, 266 tests passed.
- `npm run test:req152:e2e` — exit 0, Chromium local, 1 test passed; the latest run emitted its unique temporary evidence path and digest.
- `npm run test:e2e` — exit 0, Chromium local, 72 tests passed.
- `git diff --check` — exit 0.
- E2E de corrección: la variante `construir` de la tarjeta de Aventura mantiene `Añadir grupo` y `Quitar grupo` visibles pero deshabilitados; la construcción de suma repetida limita los términos a `payload.groups`, con recuperación válida en el límite y rechazo de un término adicional.
- No staging, public URL, API, deployment, or external network was used. The E2E interceptor aborted all requests outside the local server, allowing only local assets/data and blocking Google Fonts.

## Observable E2E evidence

- Scenario: visible child adventure entry → grouping control → partial confirmed interaction → reload → same grouping state restored.
- Evidence file: `/run/minime-agent/tmp/multiplo-request-152-d01-8950-WO4jmU/recovered-grouping.png` (unique `os.tmpdir()` path; runtime artifact, not tracked)
- SHA-256: `41b9bdb0450ac74646e0018670d0e28a127a1688e7f8f8c19ed035fe6da1ffe5`
- The assertion checked DOM-visible grouping state and zero evaluable evidence after the partial interaction; it did not call internal functions to simulate the child action.

## Candidate binding and review

- Candidate SHA: not established during Apply; coordinator establishes the immutable candidate after Apply.
- Independent reviewer: NOT_VERIFIED during Apply; Verify/review must bind this evidence to the immutable candidate SHA.
- Published evidence: none.
- Staging correction: commit `8af9f24` is already in the active candidate history and adds request-152 to `test:e2e:staging` while fixing the recovered grouping fixture validation fields. Staging was not invoked during Apply because repository policy forbids remote/staging calls here; candidate-specific staging evidence remains pending CI.
