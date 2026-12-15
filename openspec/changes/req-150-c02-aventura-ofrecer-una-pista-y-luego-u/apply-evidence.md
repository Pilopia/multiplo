# Apply evidence — C02

- Base worktree SHA at Apply evidence capture: `29978a1e372c32227408c3b3271e546265c36eda` (candidate SHA is established after Apply; this is not a completion claim).
- `npm run test:req150:c02:unit` — exit 0, 20/20 tests passed.
- `npm run test:req150:c02:e2e` — exit 0, Chromium local 1/1 passed; local server, synthetic data, external requests blocked; screenshots written to `/tmp/request-150-c02-{start,hint,alternative}-<pid>.png`.
- `npm run test:req149:c01:e2e` — exit 0, 1/1 passed.
- `npm run test:req146:unit`, `npm run test:req147:a03:unit`, `npm run test:req148:a04:unit`, `npm run test:req149:c01:unit` — exit 0.
- `npm test` — not closed: one pre-existing/adjacent A02 E2E failure in `tests/adventure-product-activity-e2e.test.js` (expected activity index 4, observed 2); remaining suite tests continued and passed/ skipped as reported. This is retained as an explicit Verify blocker, not claimed as PASS.
- `MULTIPLO_STAGING_URL` is optional in the new E2E; Apply ran with it unset and did not access staging LAN or public URLs.
