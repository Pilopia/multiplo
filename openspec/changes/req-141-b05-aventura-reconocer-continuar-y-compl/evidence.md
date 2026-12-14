# Apply evidence — Request #141 B05

## Baseline and positive contract

- Pre-Apply baseline: `git cat-file -e HEAD^:js/pattern-activity.js` and `git cat-file -e HEAD^:tests/request-141-b05.test.js` both reported that the paths did not exist (`fatal`, exit 128). The parent also had no `test:req141:*` scripts. This is the recorded negative baseline for the requested B05 behavior; it is not presented as a test run before Apply, because that run was not captured at the time.
- Positive Apply contract: `npm run test:req141:unit` — exit 0, 5/5 tests.
- Series regression: `tests/request-137-catalog-series.test.js` passes inside `npm run test:unit`; the Series/conteo generator remains separate from `js/pattern-activity.js`.

## Deterministic browser evidence

- Command: `env -u MULTIPLO_STAGING_URL node --test --test-concurrency=1 tests/request-141-b05-e2e.test.js` (`npm run test:req141:e2e`) — exit 0, 1/1.
- Entry: local `Jugar`/`Continuar` route with synthetic seed `b05-e2e`; unit seeds are `b05-fixed`, `rules`, `continue`, `interior`, `catalog`, and `b05-normal`.
- Visible actions: wrong option/value first, then keyboard-confirmed correct option/value for `recognize-rule`, `continue-pattern`, and `interior-gap`; assertion covers no advance, unchanged sequence, focus, and one-step advance.
- Viewports: 360×800 and 1280×800; no horizontal overflow. Screenshot: `/tmp/request-141-b05-patterns.png`.
- Network: Puppeteer interception aborts every non-local request; the test asserts no external requests. `MULTIPLO_STAGING_URL` is unset, so no Pages, public API, or staging-LAN request is made. `POST_PR1_E2E_PENDING` remains pending by design.

## Correction evidence — accessibility/experience regression

- The B05 E2E now emulates a 360×800 touch device (`hasTouch: true`) and uses `page.touchscreen.tap()` for the wrong visible control in each of the three pattern variants.
- After the wrong `recognize-rule` touch, the test asserts that the activity does not advance, the sequence is unchanged, and the feedback remains the retry message without the correct rule or solution-reveal wording (`tests/request-141-b05-e2e.test.js`).
- `npm run test:req141:unit` — exit 0, 5/5 tests.
- `npm run test:req141:e2e` — exit 0, 1/1 test; touch interaction and no-solution-reveal assertions passed.
- `npm run test:e2e` — exit 0, 62/62 tests, including the adjacent Request #140 traversal in its declared suite order.
- `npm test` — exit 1 in this worktree because the standalone glob order exposes the unrelated, order-sensitive Request #140 B04 traversal failure (`tests/request-140-b04-e2e.test.js`); 425 passed, 35 skipped, 1 failed. No B05 test failed, and the B04 implementation/test was not changed by this correction.

## Regression correction and complete suite

- The original full-suite failure was Request #140 B04 at `tests/request-140-b04-e2e.test.js:81-83`, caused by the B04 traversal not handling a B05 pattern card encountered in the shared adventure plan. The helper now completes visible pattern controls and uses the existing visible series move controls for descending series.
- `npm run test:req140:e2e` — exit 0, 1/1.
- `npm run test:e2e` — exit 0, 62/62 tests, 0 failures; serial Chromium/Puppeteer run.
- Candidate binding: Apply evidence is for the active worktree. Candidate SHA is not established during Apply; Verify must bind this record to the final immutable candidate SHA. No published evidence is claimed: `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

## PR preparation and scope checks

- Traceability is recorded in this Change and `docs/TRACEABILITY.md`; Gherkin scenarios are in the three Change spec deltas and the implementation is mapped to `js/pattern-activity.js`, `js/activity-catalog.js`, `js/app.js`, and the B05 tests.
- Independent review remains a separate coordinator/reviewer action; this task records non-review PR preparation only.
- No deployment or changes to Pages, DNS, proxy, workflows, API, or infrastructure were performed.
