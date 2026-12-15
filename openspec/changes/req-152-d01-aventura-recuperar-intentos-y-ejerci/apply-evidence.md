# Apply evidence

Change: `req-152-d01-aventura-recuperar-intentos-y-ejerci`

## Technical checks

- `npm run test:req152:unit` — exit 0, 5 tests passed.
- `npm run test:unit` — exit 0, 266 tests passed.
- `npm run test:req152:e2e` — exit 0, Chromium local, 1 test passed.
- `git diff --check` — exit 0.
- No staging, public URL, API, deployment, or external network was used. The E2E interceptor aborted all requests outside the local server, allowing only local assets/data and blocking Google Fonts.

## Observable E2E evidence

- Scenario: visible child adventure entry → grouping control → partial confirmed interaction → reload → same grouping state restored.
- Evidence file: `/tmp/request-152-d01-15009.png`
- SHA-256: `0446ce5ba1ec5dc83882c97b146486129ceae2a3e9226bf4ac2933897fa55cf2`
- The assertion checked DOM-visible grouping state and zero evaluable evidence after the partial interaction; it did not call internal functions to simulate the child action.

## Candidate binding and review

- Candidate SHA: not established during Apply; coordinator establishes the immutable candidate after Apply.
- Independent reviewer: NOT_VERIFIED during Apply; Verify/review must bind this evidence to the immutable candidate SHA.
- Published evidence: none.
