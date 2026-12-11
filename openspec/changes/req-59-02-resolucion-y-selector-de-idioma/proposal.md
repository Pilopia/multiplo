# Proposal

## Why

Request #58 establishes the incremental i18n contract, but the application still needs a deterministic locale decision and a user-visible way to choose among the locales that are actually complete. Request #59 makes that contract usable without changing the guest game, its progress semantics, its audio inventory, or the autonomous deployment boundary.

## What Changes

- Add a pure locale resolver with explicit guest/profile preference precedence, ordered compatible browser languages, optional already-available approximate country normalization, and `en-US` fallback.
- Keep logical locale resolution separate from effective catalog availability: preserve the requested preference while exposing an existing complete operational locale until a catalog is complete.
- Add a shared accessible language selector in the header and settings surfaces, using the endonyms `Español`, `Português (Brasil)` and `English`, while enabling only complete locales and validating incomplete ones with fixtures.
- Activate a newly complete locale on a new application start or manual selection, and persist manual preference independently from checkpoint, seed, evaluation, rewards, and learning progress.
- Emit a language-change event for later narration cancellation without requiring real audio or implementing the cancellation planned for #69.
- Document normalization, multilingual-country handling, fixtures for ES/PT/EN, privacy limits, FIFO dependency `#53 → #58 → #59 → #62 → #67 → #68`, and local synthetic QA with external network blocked.
- Preserve the guest flow, exact families link, fallback text, approved MP3/TSV editorial boundary, and all infrastructure, API, Pages, DNS, workflow, base-path, deployment, repository, and mini me boundaries.

## Capabilities

### New Capabilities

- None. The change extends the existing product contracts rather than introducing a standalone capability.

### Modified Capabilities

- `internationalization-contract`: add deterministic locale resolution, logical-versus-effective locale state, complete-locale activation, selector labels, fixtures, and language-change event behavior.
- `web-base-responsive-pwa`: add the shared accessible language selector in header/settings without changing the guest-first responsive PWA boundary.
- `automatic-progress-checkpointing`: persist language preference without changing checkpoint identity, seed, evidence, evaluation, rewards, or progress.

## Impact

- Affected frontend locale resolver, locale/catalog availability metadata, header/settings controls, local preference persistence, and language-change event boundary.
- Affected unit and browser checks for resolver precedence, normalization, availability, accessibility, reload continuity, and no-network synthetic QA.
- No new API endpoint, backend, location service, GPS/IP/country storage, audio production, runtime TTS/STT, infrastructure change, deployment, or external call.
- Implementation remains compatible with the Request #58 i18n contract and must be delivered as one OpenSpec Change and one PR after local evidence is produced.
