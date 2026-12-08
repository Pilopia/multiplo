# Apply evidence — Issue #17

Candidate scope: `req-17-m10-orquestar-sesiones-y-reanudar-activi` in the active worktree. No candidate SHA is established during Apply.

## Implemented surface

- Versioned local session orchestrator with four phases, immutable `checkpoint.plan`, bounded `state`, monotonic visible-time segments, defensive storage and terminal explicit exit.
- Existing namespaced checkpoint store now accepts guest `profileId: null`, preserves the single checkpoint key, and exposes corrupt-storage status without changing progression/history keys.
- App lifecycle persists/recoveries checkpoints around round navigation and visibility; learning history skips interruption classification when the active namespace has a valid recovery checkpoint.
- Local unit and Chromium E2E coverage added under `tests/session-recovery.test.js` and `tests/session-recovery-e2e.test.js`.

## Commands and actual results

- `npm run prepare:fola` — exit 0; SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`, 490 clips, 25 catalog entries.
- `npm run build:pages` — exit 0; generated `dist/pages` allowlisted artifact.
- `npm test` — exit 0; 201 tests, 168 passed, 33 skipped, 0 failed.
- `npm run test:e2e` — exit 0; 29 passed, 0 failed.
- `openspec validate "req-17-m10-orquestar-sesiones-y-reanudar-activi" --type change --json` — exit 0; 1 change validated, 0 issues.

All browser checks used local Chromium and synthetic/local data. No deployment, remote workflow, public API, DNS, Pages configuration, or infrastructure change is part of this Apply evidence. This file does not certify Verify, independent review, merge, publication, or deployment.
