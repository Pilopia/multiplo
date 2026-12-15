# Apply evidence — C02

- Base worktree SHA at Apply evidence capture: `29978a1e372c32227408c3b3271e546265c36eda` (candidate SHA is established after Apply; this is not a completion claim).
- `npm run test:req150:c02:unit` — exit 0, 20/20 tests passed.
- `npm run test:req150:c02:e2e` — exit 0, Chromium local 1/1 passed; local server, synthetic data, external requests blocked; screenshots written to `/tmp/request-150-c02-{start,hint,alternative}-<pid>.png`.
- `npm run test:req149:c01:e2e` — exit 0, 1/1 passed.
- `npm run test:req146:unit`, `npm run test:req147:a03:unit`, `npm run test:req148:a04:unit`, `npm run test:req149:c01:unit` — exit 0.
- `npm test` — exit 0, 490/525 tests passed, 35 skipped, 0 failed. The C02 correction also passes the previously failing A02 progression and A04 safe-exit E2Es.
- `MULTIPLO_STAGING_URL` is optional in the new E2E; Apply ran with it unset and did not access staging LAN or public URLs.

## Correction evidence

- `js/app.js` now skips C02 support rendering for unsupported/safe-exit activities whose answer state is `null`, preserving the A04 safe-exit contract.
- `tests/adventure-product-activity-e2e.test.js` now uses an explicit five-product synthetic A02 plan and resolves each mandatory activity before asserting the closing index.
- `node --test --test-concurrency=1 tests/adventure-product-activity-e2e.test.js tests/request-148-a04-e2e.test.js` — exit 0, 6/6 passed.

## Correction pass evidence — 2026-12-15

- Base `HEAD` at the start of this correction pass: `75606df4399f78dec9eac32ab6ca18a9d40bca08`; candidate SHA is not established until consolidation.
- `npm run test:req150:c02:unit` — exit 0, 23/23 passed.
- `npm run test:req150:c02:e2e` — exit 0, 1/1 Chromium passed with local server, 360px viewport, synthetic data, audio rejection fallback, screenshots, and external requests blocked.
- `node --test --test-concurrency=1 tests/adventure-product-activity-e2e.test.js tests/request-148-a04-e2e.test.js tests/request-149-c01-e2e.test.js` — exit 0, 7/7 passed.
- `npm run test:req146:unit && npm run test:req146:e2e` — exit 0, 13/13 unit and 2/2 E2E passed.
- `npm test` — exit 0, 493/528 passed, 35 skipped, 0 failed.
- The C02 E2E additionally observes unchanged objective and progression/reward snapshot, and records the assisted attempt with `assisted: true`, `representation.helped: true`, and `accredited: false`.
- No staging URL, public URL, Pages, API, infrastructure, deployment, or commit was used in this correction pass.

## Correction findings pass — 2026-12-15

- `npm run test:req150:c02:unit` — exit 0, 27/27 passed. Added family-specific representation coverage, assisted-evidence exclusion, intermediate-memory-pair regression, and the explicit baseline-negative test.
- `npm run test:req150:c02:e2e` — exit 0, 1/1 Chromium passed with local server, 360px viewport, synthetic data, audio rejection fallback, screenshots, and external requests blocked.
- `npm test` — exit 0; full project suite passed (35 tests skipped; no failures).
- Negative baseline evidence: the test `C02 prueba negativa: la línea base permitía avanzar sin resolver ayuda` intentionally models the former `errors >= 2 => advance` behavior and asserts that it fails the required `hint` contract; the test passes because the expected baseline assertion failure is observed. The implemented contract then passes the same C02 regression suite.
- Family correction: series alternatives preserve `terms`, `step`, `direction`, and `gapIndex`; pattern alternatives preserve `terms`, `step`, `variant`, and `gapIndex`; memory alternatives preserve `relation`, `pairCount`, and real pairs/cards. Unsupported families return no alternative and the UI offers none.
- Evidence correction: `assisted: true` is excluded at write time and again in mastery/progression evaluation, including assisted-only input. Memory pair success uses `result.compatible === true` even when the pair is intermediate. Explicit help always reports `solicitud-explicita`.

## Correction pass — family guidance, real regression, and reload continuity — 2026-12-15

- `npm run test:req150:c02:unit` — exit 0, 28/28 passed. Covers the real C02 state flow, family-specific message keys/parameters from `step` and `pairCount`, i18n completeness for ES/PT/EN, and the assisted-evidence boundary.
- `env -u MULTIPLO_STAGING_URL node --test --test-concurrency=1 tests/request-150-c02-e2e.test.js` — exit 0, 1/1 passed. Uses local server, synthetic data, 360px viewport, rejected audio playback, external request interception, visible controls, screenshot of continuity, and reload/recovery assertions.
- `npm test` — exit 0, 498 passed, 35 skipped, 0 failed (533 tests total).
- Family guidance now resolves `series-conteo` from `payload.step`, `patrones` from `payload.step`, and `memoria-asociacion` from `payload.pairCount`/real pair count. The same family-specific text is sent to `speakInstruction`; group-only parameters are not passed to other families.
- The negative regression now executes `createActivitySupportState`/`recordActivityResponse`/`chooseActivitySupport` on a real activity state and proves two errors preserve the activity and offer a voluntary hint rather than advancing.
- The E2E reload checkpoint verifies the same activity, unchanged error count, `hintUsed: true`, exactly one rendered hint, and no duplicated hint offer after recovery. Screenshot: `/tmp/request-150-c02-continuity-<pid>.png`.

## Candidate finding recheck — 2026-12-15

- Base `HEAD` before this recheck: `e62d5f0c48f23b05b98bdd4ff7be82a3b715993c`; candidate SHA remains unestablished until consolidation.
- `npm run test:req150:c02:unit` — exit 0, 28/28 passed.
- `npm run test:e2e` — exit 0, 72/72 passed, 0 failed, 0 cancelled; the C02 Chromium subtest passed in the complete matrix.
- The previously reported `npm run test:e2e` failure was not reproduced on the same candidate worktree. The run used the configured local Chromium executor, local/synthetic data, and the existing external-request blocking in the suites; no staging URL, public URL, deployment, or infrastructure was used.
- `git diff --check` — exit 0. The worktree retains only the four scoped C02 files already listed above.
