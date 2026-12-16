# Design

## Context

Request #153 already provides the adult surface, explicit profile selection, consent toggle, local outbox, and the `importEvents` transport operation. The current Import button only reports that import is prepared, so this Change closes the UI-to-controller gap described by Request #154. The existing synchronization contract already removes only imported/duplicate events and preserves rejected or pending local data; the new design must retain that behavior on all failures.

## Goals / Non-Goals

**Goals:**

- Make the normal adult-area Import action execute the existing consented import flow for the selected authorized profile.
- Enforce a single in-flight operation and expose accessible progress, success, and failure states.
- Keep consent/profile guards before transport invocation and preserve local state when transport fails.
- Add deterministic unit/contract coverage and local browser E2E coverage from the normal UI entry, with the staging URL seam preserved for CI.

**Non-Goals:**

- No endpoint, request schema, credential, adult gate, profile-selection, outbox, or retry-policy redesign.
- No automatic import, background retry, local-data deletion, new backend, public API call, deployment, Pages/workflow change, or real child-data activation.

## Decisions

1. **Reuse the existing controller operation.** The button handler will call the existing progress synchronization controller's import method, which already validates the selected profile, consent, event limits, `consent:true`, and partial outcomes. A second transport or direct `fetch` would duplicate contract logic and risk diverging from the established outbox semantics.

2. **Guard and lock at the UI boundary.** The handler will check the current adult authorization/profile and explicit sync consent before calling the controller, then use an in-flight flag plus the button's disabled state until the promise settles. This makes double activation single-flight even when the transport is delayed. The alternative of relying only on disabled rendering is rejected because programmatic or same-turn events can otherwise race.

3. **Render transport-derived outcomes without destructive cleanup.** On success, the status will be derived from the returned import result and remaining pending/rejected state. On rejection, the handler will render the existing safe error message and leave the controller's local state untouched; it will not call `clear`, remove the origin, or set a synchronized marker. The separate origin-deletion confirmation remains outside this Change.

4. **Test through the existing seams.** Unit/contract tests will inject a synthetic API/controller and assert no-call, one-call, success, failure, and preservation behavior. Browser E2E will open the adult area through the normal UI, select the synthetic profile/consent controls, trigger Import twice while a local mock is held open, and assert the observable status and request count. The test will support `MULTIPLO_STAGING_URL` without requiring pre-PR1 access to the old staging container and will keep external network blocked.

## Risks / Trade-offs

- [Risk] Existing UI state may not expose consent/profile readiness in one place → Mitigation: derive guards from the same adult session, selected profile, and sync-enable state already used by the area, and cover missing-consent and missing-profile negative paths.
- [Risk] A response may be successful but partially reject events → Mitigation: preserve the existing controller result and pending/rejected collections in the rendered status rather than treating every HTTP success as complete synchronization.
- [Risk] A stale response could update a later adult/profile context → Mitigation: capture the active profile/session generation before starting and ignore or surface the result only if the context is still current, consistent with the existing synchronization isolation contract.
- [Risk] Browser tests could accidentally call a public endpoint → Mitigation: use a local worktree server and request interception/mock transport, assert the expected local request, and block external network.

## Migration Plan

No data migration or API rollout is required. Apply the UI/controller wiring and tests in the candidate worktree; rollback is a revert of the Change files. Existing local outbox records remain valid because the request contract and storage keys are unchanged.

## Implementation trace

- `js/app.js`: the adult profile-selection caller exposes the existing sync panel; the Import button reads the active `authContext`, `progressSync.enabled()` consent state, and delegates to `progressSync.importPending({ consent: true })`.
- `js/progress-sync.js`: `createProgressController.importPending` creates the existing profile-scoped outbox, passes the existing `api.importEvents` transport and context signal, and enforces single-flight/context isolation. No endpoint, credential, or adult-flow changes were introduced.
- Local state preserved: `multiplo_progress_outbox_v1_profile:<profileId>` pending/rejected records; successful imported/duplicate rows are removed by the existing outbox operation, rejected rows remain rejected, and transport failures do not mutate either collection.

## Open Questions

None. The endpoint, credentials, adult gate, consent requirement, and selected-profile prerequisite are fixed by the request and existing synchronization contract.
