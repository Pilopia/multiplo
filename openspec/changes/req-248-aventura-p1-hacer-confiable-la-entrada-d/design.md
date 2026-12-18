# Design

## Context

See `proposal.md` for motivation. The current contract already has guest entry, a welcome view, localized catalogs, an adventure plan, and an approved narration coordinator. This Change must harden their handoff only: no new service, API, persistence model, exercise selector, progression rule, or audio asset is needed.

## Goals / Non-Goals

**Goals:**

- Make readiness observable and locale-coherent before child entry controls become actionable.
- Give the two child entry paths one idempotent intent-to-welcome transition and one bounded welcome-to-activity transition.
- Keep narration best-effort and cancellable, with visible text as the authoritative fallback.
- Produce a deterministic negative/positive browser proof using visible interactions, including the actual first activity.

**Non-Goals:**

- Changing the exercise plan, answer validation, progression, guest/adult identity, storage, API, privacy, audio selection, deployment, Pages, workflows, or staging infrastructure.
- Claiming the historical inert-`Continuar` report has a root cause when the controlled reproduction does not fail.
- Requiring physical-device or post-merge staging evidence before PR1.

## Decisions

1. **Use an explicit readiness gate at the entry surface.** The existing initialization path remains the source of the effective locale and handlers. Until it resolves, the UI shows a localized non-actionable preparation state. This prevents a visible CTA from advertising a handler that is not installed. An alternative of leaving the CTA active and relying on event replay was rejected because it preserves the silent-button failure mode.

2. **Make intent handling single-flight.** The entry and welcome transitions share a per-transition guard/state so pointer, click, keyboard, and duplicate delivery can confirm at most one transition. A single pre-ready intent may be retained only if it is cleared after consumption; otherwise the control remains disabled. An unbounded queue or generic event bus was rejected because it could replay stale child intent or cause double navigation.

3. **Start activity rendering independently of narration completion.** The approved audio lookup and playback remain reused, but playback is fire-and-forget, cancelable on view change, and reports failure to the existing text fallback. Waiting on a media promise was rejected because browser autoplay policy and missing clips are normal non-blocking conditions.

4. **Verify through the public UI contract.** Browser checks will exercise the two visible buttons and `Continuar`, intercept external requests, use a controlled initialization delay and synthetic audio outcomes, then assert the first activity's visible instruction and controls. Direct calls to orchestration functions are not evidence of the user journey. Existing local test tooling and Chromium runtime are reused; no new framework or external dependency is introduced.

5. **Retirement boundary.** Any superseded eager-enable path or welcome transition that can independently navigate must be removed or made unreachable in the same implementation. Existing exercise/audio/i18n modules remain shared consumers and are modified only at their entry contract. No durable data or migration is involved, so rollback is a source revert with existing local state preserved.

## Risks / Trade-offs

- **[Risk]** A delayed locale or handler can make the initial screen feel inactive. → Show an honest localized preparation message and expose the controls immediately once readiness is confirmed.
- **[Risk]** A queued touch could be replayed after the child changes context. → Allow at most one intent, associate it with the current entry state, and clear it on consumption or cancellation.
- **[Risk]** Audio failure could be mistaken for an entry failure. → Record audio outcome separately and assert text, controls, and activity independently.
- **[Risk]** Existing tests may assert an intermediate welcome screen rather than the first activity. → Update only tests whose contract predates this Change and retain assertions for plan identity and existing answer rules.
- **[Risk]** Browser evidence may pass while a physical device differs. → Keep physical-device validation explicitly pending; do not reuse it as proof or block the browser-automatable work.

## Migration Plan

No data or API migration. Apply the readiness and single-flight behavior, update local browser coverage, run the declared local checks with external network blocked, and attach redacted evidence. If the candidate must be rolled back, revert the candidate source; no stored checkpoint or user data needs transformation. Private staging revalidation, if the current orchestration requests it after merge, uses the same SHA and synthetic credentials under its existing contract and is not executed as a public or production check here.

## Open Questions

None that change the contract or task breakdown. The exact existing module names and selectors are implementation details to resolve during Apply by inspecting the current entry wiring.
