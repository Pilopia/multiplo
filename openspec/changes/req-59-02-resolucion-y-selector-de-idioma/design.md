# Design

## Context

The existing `js/i18n-contract.js` validates local catalogs and exposes the
legacy `language: es` alias, while `js/app.js` creates the single runtime. The
existing session and progress modules already isolate guest/profile namespaces
and persist checkpoints. The design therefore extends those boundaries rather
than introducing another resolver, storage format, API, location service, or
audio path. See `proposal.md` for the motivation and the delta specs for the
observable contract.

## Goals / Non-Goals

**Goals:**

- Make locale resolution deterministic, pure, and independently testable.
- Represent logical preference, catalog completeness, and effective operational
  locale as separate values.
- Reuse one selector contract in header and settings with complete-locale
  gating and native accessibility semantics.
- Persist only the language preference in the active namespace, leaving the
  checkpoint payload and learning state untouched.
- Provide fixture-based ES/PT/EN validation and local browser evidence without
  external network or real child data.

**Non-Goals:**

- No mass translation, new backend/API, IP/GPS lookup, location storage, or
  remote locale service.
- No MP3 recounting, production, synthesis, transcription, runtime TTS/STT,
  or implementation of narration cancellation planned for #69.
- No changes to Pages, DNS, Cloudflare, workflows, base path, deployments,
  other repositories, mini me, or future locale dictionaries.

## Decisions

1. **Pure resolver with explicit inputs.** Add a resolver that accepts an
   explicit preference, ordered browser language tags, an already-available
   approximate country, and supported/completeness metadata. It normalizes
   documented aliases and region tags without reading browser storage or
   performing I/O. Preference order is explicit preference, first compatible
   browser language, country mapping, then `en-US`.

   Alternatives rejected: resolving directly inside DOM startup (hard to test
   and mixes policy with rendering), and adding a geolocation/provider call
   (violates privacy and scope).

2. **Logical versus effective state.** Keep the requested logical locale and
   the effective locale used to render messages in separate runtime fields.
   Completeness is derived from the existing catalog validator/fixtures. A
   requested incomplete locale remains visible as a preference but cannot
   replace the current operational catalog; a later startup or manual change
   can activate it once complete.

   Alternative rejected: silently replacing the preference with Spanish,
   because it loses user intent and makes completion activation impossible.

3. **One selector contract, two placements.** Use one accessible selector
   model/rendering path for header and settings. Options carry stable locale
   IDs, endonym labels, completeness/disabled state, and the current state;
   native buttons/select semantics, visible focus, keyboard activation, touch
   targets, and screen-reader labels provide the accessibility boundary.

   Alternative rejected: separate header/settings implementations, which would
   drift in enabled-locale policy and event behavior.

4. **Preference storage is separate from checkpoints.** Store the selected
   locale under a versioned preference key derived from the active guest/profile
   namespace. The checkpoint schema, seed, plan, evidence, evaluation, rewards,
   and progress writers are not modified. Context changes invalidate stale
   preference reads just as they invalidate stale checkpoint responses.

   Alternative rejected: adding language to checkpoint `state`, which would
   couple presentation preference to recoverable learning state and risk
   changing deterministic session semantics.

5. **Change event is a local boundary.** Emit a non-audio language-change event
   after a successful manual activation, with old/new logical and effective
   locale metadata. The event is deliberately consumable by future narration
   code but has no cancellation side effect in this Change.

6. **Fixtures and browser executor.** Unit tests cover normalization,
   precedence, unknown fallback, completeness, namespace persistence, and event
   payloads. The configured browser executor runs local E2E checks for selector
   placement, keyboard/touch behavior, reload continuity, responsive layout,
   and blocked external requests. Fixtures represent ES, PT and EN without
   claiming later dictionaries are complete.

## Risks / Trade-offs

- **[Risk]** Locale tags from browsers vary in case, separators, and region.
  **Mitigation:** normalize BCP-47-like tags at the pure boundary and test
  unknown/malformed values against the documented table.
- **[Risk]** A partial PT or EN fixture could be mistaken for a production-ready
  catalog. **Mitigation:** keep `assigned`, `complete`, and `enabled` explicit;
  fixtures validate shape only and never set `complete` without all required
  keys.
- **[Risk]** A preference key could cross guest/profile contexts.
  **Mitigation:** derive it only after canonical namespace validation and add
  cross-context tests alongside existing checkpoint isolation tests.
- **[Risk]** Selector placement may introduce responsive overflow or interrupt
  the active game. **Mitigation:** keep it in approved header/settings surfaces,
  verify supported viewports in the browser executor, and retain guest-first
  navigation.
- **[Risk]** A language event could be interpreted as audio cancellation too
  early. **Mitigation:** document and test event emission only; defer consumer
  cancellation to #69.

## Migration Plan

No deployment or durable schema migration is part of this Change. On first load,
the resolver reads the existing `language: es` compatibility value and treats it
as the logical alias for `es-419`; no existing checkpoint key is rewritten. A
manual selection writes the new versioned preference key in the current
namespace. If the preference is malformed or storage is unavailable, the
runtime falls back in memory to the resolver result and the game remains
usable.

Rollback removes the selector wiring and preference reader/writer while leaving
checkpoint and progress keys untouched; the existing `language: es` runtime
continues to operate. Verification must rerun the relevant unit and browser
checks after rollback wiring is removed.

## Open Questions

None. The issue fixes the locale labels, precedence, privacy boundary, FIFO
order, and event semantics needed for implementation.
