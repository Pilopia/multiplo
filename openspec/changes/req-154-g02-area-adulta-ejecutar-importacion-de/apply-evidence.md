# Apply evidence — req-154-g02-area-adulta-ejecutar-importacion-de

## Checks

| Command | Result |
|---|---|
| `npm run test:req154:g02:unit` | PASS, 14/14, exit 0 |
| `npm run test:req154:g02:e2e` | PASS, 1/1, exit 0; Chromium local UI flow, synthetic transport, external requests blocked |
| `openspec validate --changes req-154-g02-area-adulta-ejecutar-importacion-de --strict` | PASS, 1/1, exit 0 |
| `openspec validate --change req-154-g02-area-adulta-ejecutar-importacion-de --strict` | CLI incompatibility: installed CLI reports `unknown option '--change'`; equivalent supported command above passed |
| `git diff --check` | PASS |

## Coverage

- Missing consent or profile: zero transport calls.
- Import payload: existing `importEvents` contract with `consent:true`.
- Single-flight: two UI activations during a retained response produce one request; temporary screenshots are written under `${os.tmpdir()}/multiplo-request-154-${process.pid}`.
- Partial result: imported and duplicate events leave the queue; rejected events remain in rejected state.
- HTTP 401/403/423/429 and network failure: pending/rejected local state remains unchanged.
- E2E starts through the adult entry, selects the synthetic profile, enables consent, imports through the UI, and blocks external network. `MULTIPLO_STAGING_URL` remains the explicit staging seam.

## Scope review

Only `js/app.js`, `js/progress-sync.js`, `package.json`, the two Request #154 test files, and this Change's OpenSpec artifacts are changed. No endpoint, credentials, adult gate, Pages, DNS, proxy, base path, workflow, backend, deployment, or public API files were modified.

## Candidate identity

`[CANDIDATE_SHA pending coordinator consolidation]`

No published application, deployment, public API call, or external version was used as evidence.
