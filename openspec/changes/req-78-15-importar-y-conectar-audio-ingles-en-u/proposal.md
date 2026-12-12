# Proposal

## Why

Request #78 completes the approved `en-US` audio leg of the FIFO chain after #77. The English editorial catalog and the existing local audio player need the 641 approved MP3 resources connected and validated so an English event resolves to its own clip without changing Spanish, Portuguese, locale selection, or the guest game.

## What Changes

- Import the approved `en-US` audio resources through the existing manifest/importer boundary using the canonical TSV and approved folder as editorial inputs, without recounting the 1,923-file inventory.
- Validate each of the 641 entries for ID, exact text, context, decoding, hash, duration, and local path; produce concrete diagnostics containing URL, ID, locale, and error for resource failures.
- Extend the local English editorial/voice mapping and manifest coverage so `en-US` resolves only its matching approved resource and remains isolated from `es-419`, `pt-BR`, and other locales.
- Extend the existing narration player contract for `en-US`: honor the existing locale resolver, cancel the prior clip on locale/event changes, preserve English text fallback, and avoid aggressive retries or locale substitution.
- Add local synthetic fixtures and reproducible unit/browser checks for valid, invalid, cancelled, and fallback English clips with external network blocked.
- Preserve the guest experience, existing locale-selection implementation, publication/infrastructure boundaries, and no-deploy/no-real-child-data constraints.

## Capabilities

### New Capabilities

None. This Change completes an approved locale-specific increment within existing editorial and narration capabilities.

### Modified Capabilities

- `editorial-manifest-importer`: import and validate the approved 641-entry `en-US` audio slice using the existing importer and independent editorial TSV access.
- `english-editorial-completeness`: connect the approved English audio IDs, text, context, and local paths without changing the existing English text catalog contract.
- `editorial-voice-mapping`: add the validated `en-US` event-to-audio mapping and concrete resource diagnostics while preserving Spanish and Portuguese mappings.
- `narration-audio-player`: resolve and play the requested `en-US` clip only, cancel stale playback on locale/event changes, and retain English textual fallback on failure.

## Impact

- Affected areas: existing manifest/importer utilities, local approved audio assets/metadata, English editorial and voice mapping data, narration-player integration, and focused tests/fixtures.
- No new API, backend, geolocation, locale-selection service, TTS/STT, runtime synthesis, or external runtime request is introduced.
- The canonical TSV and approved Drive folder are editorial inputs for import/validation only; QA uses checked-in/local fixtures with network access blocked.
- No Pages, DNS, Cloudflare, workflow, base-path, common API, other repository, or mini me changes; no deployment is part of this Change.
