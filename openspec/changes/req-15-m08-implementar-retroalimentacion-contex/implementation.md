# Apply implementation notes

## Inventory and retirement ledger

| Area | Reused | Modified | Retired |
|---|---|---|---|
| Question engine | `createQuestionRound`, `evaluateAnswer`, `revealHint`, `advanceRound` | Adds `support` and `firstErrorFeedback` to the ephemeral question state; scoring remains in `advanceRound` | None |
| Feedback and hints | `#juego-feedback-box`, `#juego-groups-container`, `renderHintInfo` | `renderContextualFeedback` composes the first-error comparison and keeps the three options | None |
| Progress/history | `firstAttemptCorrect`, `learningHistory`, `progression.js` | No durable schema or writer changed; support is not persisted | None |
| Navigation | `handleContinueClick`, `navigateTo`, `btn-juego-back` | Adds `Otra forma`, explicit return, and local exit from the support panel | None |
| Voice | `StarGuideCoordinator`, Fola catalog | Routes optional support narration to existing `ayudaOtroIntento`/`refuerzoRonda` clips with visible fallback | None |

The local search found no superseded feedback or reinforcement caller to delete. The new `contextual-feedback.js` is pure and has no storage, network, or progression writer.

## Evidence map

- Unit: `tests/contextual-feedback.test.js` covers directed representations, `6×4`/`36`, non-representable distractors, commutative label, two-error threshold, one reinforcement per episode, first-attempt immutability, and four-question scoring.
- Browser: `tests/request-15-feedback-e2e.test.js` covers first error, three options retained, strategy-specific rendering (`sum`/`count`/`array`), the labelled commutative alternative, a resolvable three-option equivalent reinforcement, return, attempts, first-attempt result, explicit audio fallback, blocked local storage, and local browser execution.
- Existing regression: `tests/request-14-hints.test.js` remains green with the new support state.
- No canonical specs were changed; this note belongs to the active Change only and is not a claim of archive or deployment.

## Apply command evidence

- `npm ci`: attempted; exit 226 because the managed worktree's existing `node_modules/.bin` is read-only (`EROFS`). No dependency change was made.
- `npm run prepare:fola`: exit 0; Fola SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`, 490 clips.
- `npm run build:pages`: exit 0; allowlisted `dist/pages` generated locally.
- `npm test`: exit 0; 152 passed, 33 skipped, 0 failed.
- `npm run test:e2e`: exit 0; 26 passed, 0 failed, local Chromium only.
- `openspec validate req-15-m08-implementar-retroalimentacion-contex --type change --strict`: exit 0.
- `test:metrics` was inspected and not run because this Change does not modify metrics, Worker, outbox, or metric contracts.
- No remote deployment, external repository, infrastructure, API call, or canonical-spec sync was performed.
