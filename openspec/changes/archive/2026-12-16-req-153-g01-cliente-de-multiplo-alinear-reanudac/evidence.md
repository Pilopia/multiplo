# Apply evidence — req-153-g01-cliente-de-multiplo-alinear-reanudac

## Contract evidence

The repository contains no separately versioned OpenAPI document for this endpoint. The active Change delta is the controlling local contract evidence: `GET /api/v1/progress/{profileId}/{productId}/sessions/resume`, with `profileId` and `productId` in the path, no `sessionId` path segment or query parameter, and the existing synthetic checkpoint response shape (`profileId`, `productId`, `sessionId`, `state`). The contract test rejects the historical `sessions/{sessionId}/resume` route and does not import or reuse CSRF diagnostics.

## Checks

| Command | Result |
|---|---|
| `node --test tests/progress-sync.test.js tests/progress-sync-e2e.test.js` | PASS, 13/13, exit 0 |
| `npm test` | PASS, 523 passed, 35 skipped, 0 failed, exit 0 |
| `npm run test:req153:g01:e2e` | PASS, 2/2, exit 0; local Chromium and external requests blocked |
| `npm run test:req153:g01:e2e:staging` | Prepared for CI; requires explicit `MULTIPLO_STAGING_URL`, no LAN URL is a default |
| `openspec validate req-153-g01-cliente-de-multiplo-alinear-reanudac --type change --strict --json` | PASS, 1/1, exit 0 |

## Candidate identity

`[CANDIDATE_SHA pending coordinator consolidation]`

No published application, deployment, public API call, or external version was used as evidence.
