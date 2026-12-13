# Apply evidence — Request #82

Candidate worktree: `request-82-19-qa-accesibilidad-experiencia-y-regres`
Base observed: `ac9be6f` (contains the merge of #81).

## Scope and dependency

- #81 is integrated: `git merge-base --is-ancestor 2f91298 HEAD` exits 0.
- The local inventory uses only synthetic fixtures and the namespaces `guest`, `11111111-1111-4111-8111-111111111111`, and `22222222-2222-4222-8222-222222222222`.
- The replacement matrix is in `tests/fixtures/request-82-qa.js`; fixed-round coverage is mapped to the current route and no historical suite is claimed when not executed.

## Commands and results

| Command | Result |
|---|---|
| `npm run test:req82:unit` | PASS, exit 0, 4 tests |
| `npm run test:req82:e2e` | PASS, exit 0, 2 tests; Chromium, 360/768/1280; external requests blocked |
| `npm run test:unit` | PASS, exit 0, 219 tests |
| `npm run test:e2e` | PASS, exit 0, 58 tests; Chromium, concurrency 1, local servers, external requests blocked |
| `npm test` | PASS, exit 0; complete repository test glob |
| `openspec validate --changes req-82-19-qa-accesibilidad-experiencia-y-regres --strict --json` | PASS, exit 0, 1/1 Change válido |

## Audio and limits

Concrete local diagnostics preserve `url`, `audio_id`, `locale`, and `error` in the unit suite. Missing real clips keep audible certification `pending`; text fallback, navigation, mute, and explicit repeat are separately covered. No audio is generated, synthesized, transcribed, downloaded, or audited against the 1.923 MP3 inventory.

No public URL/API, real child data, Pages, DNS, Cloudflare, base path, workflow, other repository, mini me, or deployment was changed or used.
