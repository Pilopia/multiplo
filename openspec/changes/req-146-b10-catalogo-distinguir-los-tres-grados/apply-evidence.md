# Apply evidence — Request #146 / B10

Candidate identity: `CANDIDATE_SHA_PENDING_COORDINATOR` (Apply does not create or await the immutable consolidation SHA). Current worktree HEAD at evidence capture: `fa4e3e05867dbe8641e8ebf914eca38d99ee6b7b`.

## Commands and results

- `npm run test:req146:unit` — PASS, 5 tests, exit 0.
- `node --test --test-concurrency=1 tests/request-146-b10-e2e.test.js` — PASS, 1 test, exit 0. Chromium local, 360 px/touch, external requests blocked; screenshot `/tmp/request-146-b10.png`.
- `npm run test:unit` — PASS, 251 tests, exit 0.
- `node --test tests/request-144-b08.test.js` — PASS, 4 tests, exit 0.
- `node --test --test-concurrency=1 tests/request-144-b08-e2e.test.js` — PASS, 1 test, exit 0.
- `npm run test:e2e` — PASS, 66/66 tests, exit 0. The pre-existing Request #142 B06 assertion was corrected in this worktree to wait for the rendered touch state before the second action; the regression now passes without changing B10 behavior.
- `openspec validate --changes "req-146-b10-catalogo-distinguir-los-tres-grados" --strict` — PASS, 1/1.

## Candidate-specific notes

- Unit coverage includes the negative legacy indistinction, all three B10 families/grades, deterministic ranges, unique solution, error/retry, voluntary hint, non-autonomous result, and historical payload readability.
- E2E enters through `Jugar`/Aventura, uses visible controls, observes the three B10 grades, verifies representation/help states, error feedback, 360 px no-overflow, and blocked external network.
- Relevant dependency suites #139, #140, #143 and #144 pass in the executed local checks.
- Revalidation also passed `node --test --test-concurrency=1 tests/request-142-b06-e2e.test.js` (1/1, exit 0), confirming the reported correction.
- `POST_PR1_E2E_PENDING`: staging and deployment were not executed by Apply.
- No published-version evidence is used; `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.
