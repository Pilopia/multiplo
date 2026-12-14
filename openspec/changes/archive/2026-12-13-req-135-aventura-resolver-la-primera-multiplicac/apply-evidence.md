# Apply evidence

- Change: `req-135-aventura-resolver-la-primera-multiplicac`
- Workflow: native OpenSpec Apply, schema `spec-driven`
- Worktree base SHA at verification: `7776c801f73e995e1f44ea9f68b4971866067438`
- Candidate SHA: pending coordinator consolidation; no published evidence used.
- Unit/contract: `npm run test:unit` — 228/228 passed, exit 0.
- Focused E2E: `node --test --test-concurrency=1 tests/adventure-orchestration-e2e.test.js` — 2/2 passed, exit 0.
- Full E2E: `npm run test:e2e` — 60/60 passed, exit 0.
- Smoke: `node --test --test-concurrency=1 tests/adventure-orchestration-e2e.test.js tests/staging-smoke-e2e.test.js` — 3/3 passed, exit 0; local fallback used because `MULTIPLO_STAGING_URL` was not set.
- Static check: `git diff --check` — passed.
- Screenshots from Chromium local:
  - `/tmp/req-135-adventure-initial.png` — SHA-256 `3fd611e8dfa050ef0135116c8e649ec69be15dc1cce1907aed8142b21928a680`
  - `/tmp/req-135-adventure-retry.png` — SHA-256 `ad4ca263d4f90af31236615d1a4ecaf0d0d024298ee0b5260570ab64cfec9b83`
  - `/tmp/req-135-adventure-correct.png` — SHA-256 `120ed1ddd2dd197d2015d86dd66258d701fee208ed7ff9fcfcb0051225051e23`
- `POST_PR1_E2E_PENDING`: staging workflow after PR1 merge must verify the exact candidate SHA; no deployment was performed.
