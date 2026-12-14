# Apply evidence

Candidate identity: pending coordinator consolidation; no published build or deployment was used.

## Automated checks

- `npm run test:req138:unit` — exit 0; 9 tests passed (B01 catalog regression plus B02 unit/contract cases).
- `npm run test:req138:e2e` — exit 0; 2 Chromium tests passed with a local HTTP server, synthetic payloads, and external requests blocked.
- `npm test` — exit 0; 404 passed, 35 skipped by pre-existing repository gates, 0 failed.
- `openspec validate --change "req-138-b02-aventura-completar-y-ordenar-series" --strict` — exit 1 because this CLI does not support `--change`.
- `openspec validate "req-138-b02-aventura-completar-y-ordenar-series" --strict` — exit 0; Change valid.

## Scenario evidence

- Interior gap: seed `request-138:series-conteo-template-3`; wrong value produces retry feedback and keeps Continue disabled; correct value advances once.
- Descending order: seed `request-138:series-conteo-template-2`; visible buttons and ArrowLeft/ArrowRight perform equivalent moves; boundary controls disable; focus and 360px/1280px overflow are checked.
- Captures: `/tmp/req-138-b02-gap-interior.png` SHA-256 `91237eda83910dae92552f474dbb6d2d2215326926b6798765fc344ba576097b`; `/tmp/req-138-b02-descending.png` SHA-256 `2df391f3bf2c636444bbf874b71690c0d12ca6b3334e5ab33cfe74e8068a72a3`.
- Network: local test origin and `data:` only; Google Fonts were aborted; no Pages or `https://api.pilopia.com` traffic.

## Scope and delivery boundary

- Changed only adventure rendering/state, series adapter, CSS, tests, package test aliases, and this Change evidence.
- No catalog, API, persistence, infrastructure, Pages, DNS, workflow, staging, or deployment changes.
- PR URL, immutable candidate SHA, and independent review remain coordinator/human delivery evidence and are not claimed by Apply.
