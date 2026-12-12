# Apply evidence — Request #75

## Commands and results

- `node --test tests/request-75-manifest-importer.test.js` — exit 0; 5 passed, including rejection of incomplete MP3 sample sets.
- `node --test --test-concurrency=1 tests/request-75-manifest-importer-e2e.test.js` — exit 0; 1 passed.
- `npm run test:unit -- --test-concurrency=1` — exit 0; 166 passed, 0 failed.
- `openspec validate --changes --json` — exit 0; requested change valid, 0 findings.
- `npm test` — exit 0; 278 passed, 34 skipped, 0 failed (312 tests).
- `npm run test:e2e` — exit 0; 49 passed, 0 failed (41 suites).

## Cases

- Approved: valid synthetic TSV/MP3 fixtures for `es-419`, `pt-BR` and `en-US`; deterministic byte serialization; independent preflight result shape; preflight requires and probes at least one MP3 sample for each of `es-419`, `pt-BR` and `en-US`; validated manifest mapping; guest/text fallback.
- Rejected: malformed TSV, missing association, duplicate `locale`/`audio_id`, inconsistent SHA-256, corrupt MP3 and unvalidated manifest entry.
- Rejected: incomplete preflight MP3 sample sets, with the missing locales named in the diagnostic.
- Blocked/not confirmed: mocked external TSV/MP3 transport returns `no confirmado` with concrete `403 Forbidden`; fixture evidence explicitly remains non-certification of real importation.
- Omitted by scope: full approved MP3 inventory, real editorial transport, #60 complete, #76–#78, deployment and infrastructure changes.

No published evidence is used; no deployment or real importation is claimed.
