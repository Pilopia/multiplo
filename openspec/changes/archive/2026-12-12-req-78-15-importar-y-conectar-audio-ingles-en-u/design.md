# Design

## Context

The repository already has a manifest importer, locale contract, English editorial catalog, voice mappings, and an injectable narration player. Requests #75–#77 establish the approved-resource import and audio-integrity pattern; #59–#68 establish locale selection and English text completeness. This Change adds the `en-US` resource slice at those existing boundaries. The approved Drive folder and canonical TSV are editorial inputs only; implementation and QA must use local fixtures with external network blocked.

## Goals / Non-Goals

**Goals:**

- Make the 641 approved `en-US` records locally addressable and independently verifiable.
- Preserve stable ID/text/context relationships and isolate English paths from Spanish and Portuguese resources.
- Reuse the existing locale resolver and single-active-clip cancellation semantics.
- Keep English text visible and the guest game usable for missing, corrupt, invalid, or rejected clips.
- Produce reproducible local evidence for import, integrity, routing, cancellation, fallback, and browser behavior.

**Non-Goals:**

- Reimplementing locale selection, adding geolocation, or changing default-language policy.
- Recounting the global inventory, obtaining resources during runtime, or adding a remote API/backend.
- Producing, synthesizing, transcribing, or dynamically generating audio.
- Modifying Spanish/Portuguese assets, Pages, DNS, Cloudflare, workflows, base path, common API, other repositories, or mini me.
- Deploying or using real child data.

## Decisions

### Reuse the existing importer and manifest contract

The English bundle will enter through `js/editorial-manifest-importer.js` and the same manifest/integrity representation used by #75–#77. This preserves one source of truth for resource identity and avoids a parallel English asset format. A separate editorial TSV read remains an input concern rather than a runtime dependency.

### Keep locale resolution outside the audio increment

Audio requests will consume the existing resolver from `js/i18n-contract.js`/related locale infrastructure. The Change adds coverage for the resulting `en-US` request but does not add a selector, country lookup, or new fallback algorithm. This protects the established manual-preference → browser → available-country → English fallback order.

### Extend the local player, not the transport

`js/narration-audio-player.js` remains the single playback boundary. Its injected resolver receives the requested ID and locale, cancels the prior active request before a new one, ignores stale callbacks, and returns structured failure data. The UI keeps the existing English text fallback; no runtime network or TTS path is introduced.

### Validate the exact approved slice and preserve other locales

The importer/fixtures will assert 641 `en-US` records and per-record integrity fields, while regression fixtures assert that `es-419` and `pt-BR` mappings are unchanged. The implementation will not infer missing English resources from another locale.

### Browser verification uses the configured local executor

Unit tests cover deterministic import, mapping, cancellation, and diagnostics. A local browser check will exercise a real event, an invalid English clip, a language switch during playback, and continued text interaction with network interception/blocking. The configured Chromium runtime executes these checks; no human or public-site navigation is required.

## Risks / Trade-offs

- [Risk] The approved bundle or TSV may be unavailable in the workspace at implementation time → [Mitigation] keep editorial acquisition separate, record the concrete missing URL/ID/locale/error, and use only local fixtures for QA; do not fabricate audio or claim completion.
- [Risk] A malformed record could silently route to another language → [Mitigation] require exact ID/locale lookup and negative tests proving no cross-locale substitution.
- [Risk] Late `ended`/`error` callbacks could overwrite a newer request → [Mitigation] retain request identity/generation checks and test cancellation plus stale callbacks.
- [Risk] A full bundle could enlarge the static artifact → [Mitigation] use the existing asset layout and Pages allowlist, measure the local artifact, and make no publication change in this Change.
- [Risk] Browser autoplay rejection could appear as missing content → [Mitigation] preserve immediate English text and explicit user-triggered repeat behavior; treat audible playback as optional for continued play.

## Migration Plan

1. Add the approved local `en-US` manifest/mapping output through the existing importer and validate all 641 records.
2. Add focused fixtures and regression coverage, then run the declared unit and browser checks with network blocked.
3. If validation fails, retain the previous locale/resource mappings and report the exact diagnostics; do not substitute another locale.
4. No production deployment or infrastructure migration is performed by this Change.

## Open Questions

None. The approved sources, record count, locale behavior, fallback, and operational boundaries are specified by Request #78 and the existing contracts.
