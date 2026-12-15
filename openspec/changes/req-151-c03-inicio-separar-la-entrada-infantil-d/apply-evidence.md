# Apply evidence — Request #151 / C03

## Scope

Request #151, H-UX-01 and H-PERSIST-02. Local synthetic QA only; no staging, public URL or API calls.

## Automated evidence

- `npm run test:req151:c03:unit` — exit 0, 23 tests passed (identity, i18n, responsive tokens and Inicio contract).
- `npm run test:req151:c03:e2e` — exit 0, Chromium 1 test passed at 360x800, touch enabled, local worktree server and external requests blocked.
- `env -u MULTIPLO_STAGING_URL node --test --test-concurrency=1 tests/request-46-option-controls-e2e.test.js tests/request-59-language-selector-e2e.test.js` — exit 0, 3 tests passed.
- `npm test` — exit 0, 536 tests observed, 501 passed, 35 skipped, 0 failed.

## Browser evidence

The Change E2E captures local evidence at:

- `/tmp/request-151-c03-child-360-408.png` — guest child route and levels at 360x800; SHA-256 `e7c7b49ea007de2ff2f4225712c742fefa3acc7824f6282cc9103bd5810698c6`.
- `/tmp/request-151-c03-return-360-408.png` — adult surface closed, child surface restored and focus returned to `btn-save-progress`; SHA-256 `2024f398f36d69d0974d51547d6ae6af664e1eda95a0854d5ac74abd192d0928`.

The same capture was also emitted by the retry as `*-494.png` with the same digest.

The test asserts no horizontal overflow, the exact families URL, no identity interaction for guest play, separated adult controls, visible focus restoration and no requests outside the local origin (Google font requests are aborted and excluded from violations).

## Candidate binding

Base worktree SHA before Apply: `ced5ba1caca3f5144d7f15b53de671fc1096a9c3`.
Candidate SHA: pending coordinator consolidation after Apply; this evidence is not a published-version claim.

Task 3.3 Apply evidence is complete: the local captures above cover the child route and adult return at 360x800 and trace to Request #151, H-UX-01 and H-PERSIST-02. Candidate SHA binding remains a Verify responsibility; the current active-worktree implementation SHA is `1b207bf8a1f5fa24c29fbaaa78d76a4e495ce30e` and is not asserted as the final immutable candidate SHA.
