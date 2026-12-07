# Apply evidence — Request #4

## Scope

Frontend-only voluntary progress synchronization. Guest play and local history remain independent. QA uses synthetic UUIDs, local storage doubles, local HTTP server and injected transport; no public API call or deployment was used.

## Checks

| Command | Result |
|---|---|
| `node --test tests/progress-sync.test.js` | PASS, 8 tests, exit 0 |
| `node --test tests/progress-sync-e2e.test.js` | PASS, Chromium local, exit 0 |
| `npm run prepare:fola` | PASS, 490 clips, SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` |
| `npm run build:pages` | PASS, allowlisted `dist/pages` |
| `npm run test` | PASS, 104 passed, 33 skipped, 0 failed, exit 0 |
| `npm run test:e2e` | PASS, local Chromium, exit 0 |
| `openspec validate req-4-pilopia-m2-sincronizar-progreso-e-histor --type change --strict --json` | PASS, 1/1, exit 0 |

`npm ci` was attempted but the pre-existing `node_modules/.bin` mount is read-only and returned `EROFS`; dependencies already present were used for the successful checks. `npm run test:metrics` is not a #4 requirement and was not run.

## Requirement mapping

The implementation and mapping are recorded in `docs/TRACEABILITY.md` and `docs/QUALITY_AND_VALIDATION.md`. The API contract deliberately has no historical-event GET; the client only reads versioned summary and pending local events. No personal fields, service secrets, legacy endpoint or port 8100 are used.

## [PUBLISHED_EVIDENCE]

None. No published application or external deployment was used as evidence.
