# Apply evidence — Request #71

## Candidate scope

- Change: `req-71-08-asociar-eventos-de-aventura-a-locucio`
- Repository/worktree: `Pilopia/multiplo` / dedicated request worktree
- Candidate SHA: not established during Apply; Verify must bind evidence to the immutable candidate
- Deployment: none
- External API, public URL, Drive, MP3 package and real child data: not used

## Implemented surface

- `js/editorial-contract.js`: one versioned `req-71-v1` adventure matrix, resolver, stable export, TSV/discrepancy validation and opt-in future extension contract.
- `js/star-guide.js`: existing Fola consumer reuses the matrix; `text-only` and missing audio preserve text/navigation without automatic retries.
- `tests/fixtures/adventure-editorial-mapping.js`: synthetic independent UI/TSV/locale/context/status fixture.
- `tests/request-71-editorial-voice-mapping.test.js`: matrix, locales, IDs, TSV, discrepancy, fallback and extension coverage.
- `tests/request-71-editorial-voice-mapping-e2e.test.js`: local browser path, valid/text-only/missing audio, responsive 360/768/1280 and blocked external requests.
- `docs/EDITORIAL_VOICE_MATRIX.md`: provenance audit and Request #71 contract.

## Checks

| Command | Result |
|---|---|
| `npm run test:unit` | PASS, exit 0, 138 tests |
| `node --test --test-concurrency=1 tests/request-71-editorial-voice-mapping-e2e.test.js` | PASS, exit 0 |
| `openspec validate req-71-08-asociar-eventos-de-aventura-a-locucio --type change --strict` | PASS, exit 0 (the requested legacy `--change` spelling is unsupported by installed CLI; `--type change` is its native equivalent) |
| `npm test` | 243 pass, 34 skip, 1 pre-existing environment failure |

The single full-suite failure is the historical Fola browser test, which requests the intentionally external/untracked WAV package under `assets/audio/fola/audios/`; that directory is absent in this worktree and the test reports `NotSupportedError`. The immutable Fola contract/manifest unit checks pass. No binary was added to satisfy it; the package must be supplied and SHA-256 verified by the authorized asset workflow.

## PR handoff

Suggested title: `feat(editorial): associate adventure events with canonical voice mappings`

Description should include the matrix/TSV separation, fallback behavior, local-only QA, the exact passing commands above, the missing external WAV package limitation, and that no deployment or future #74 behavior is included. Independent review and final candidate SHA remain for Verify/review.
