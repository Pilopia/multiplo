# Apply evidence

Change: `req-152-d01-aventura-recuperar-intentos-y-ejerci`

## Technical checks

- `npm run test:req152:unit` — exit 0, 17 tests passed.
- `npm run test:unit` — exit 0, 266 tests passed.
- `npm run test:req152:e2e` — exit 0, Chromium local, 1 test passed.
- `git diff --check` — exit 0.
- E2E de corrección: la variante `construir` de la tarjeta de Aventura mantiene `Añadir grupo` y `Quitar grupo` visibles pero deshabilitados; la construcción de suma repetida limita los términos a `payload.groups`, con recuperación válida en el límite y rechazo de un término adicional.
- No staging, public URL, API, deployment, or external network was used. The E2E interceptor aborted all requests outside the local server, allowing only local assets/data and blocking Google Fonts.

## Observable E2E evidence

- Scenario: visible child adventure entry → grouping control → partial confirmed interaction → reload → same grouping state restored.
- Evidence file: `/tmp/request-152-d01-1324.png`
- SHA-256: `9b7d75f1871fe05e503e2f9a4061b985a2e4c09e760ee65bbb8e8c0fd95db237`
- The assertion checked DOM-visible grouping state and zero evaluable evidence after the partial interaction; it did not call internal functions to simulate the child action.

## Candidate binding and review

- Candidate SHA: not established during Apply; coordinator establishes the immutable candidate after Apply.
- Independent reviewer: NOT_VERIFIED during Apply; Verify/review must bind this evidence to the immutable candidate SHA.
- Published evidence: none.
