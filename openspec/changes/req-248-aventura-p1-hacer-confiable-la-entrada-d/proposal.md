# Proposal

## Why

Remote Request #248 reports that a valid first touch can be lost while Inicio is still installing its handlers, and that `Continuar` has appeared inert on the path into Aventura. The entry must expose an honest preparation state, initialize its locale before enabling controls, and complete the welcome-to-first-activity transition without depending on narration finishing or succeeding.

## What Changes

- Add an accessible, localized preparation state for Inicio and the two approved child entry points (`Jugar gratis` and `Nueva aventura`), keeping controls unavailable until their handlers and effective locale are ready.
- Make the first valid touch deterministic and idempotent: either queue one intent during preparation or reject the unavailable control, then perform one transition only.
- Preserve the guest route and existing adult entry; do not change exercise assignment, answer-advance rules, or the approved audio selection.
- Make welcome continuation bounded and non-blocking when narration is delayed, rejected, unavailable, or fails; visible text and the `Continuar` action remain usable.
- Add a browser regression that reproduces the pre-fix lost-click/inert-control conditions and a positive browser journey from both entry buttons through the first interactive activity, with redacted trace or capture evidence.
- Keep local Chromium validation on synthetic data with external network blocked; leave private staging revalidation as a post-merge conditional, not a pre-PR claim.

## Capabilities

### New Capabilities

None.

### Modified Capabilities

- `web-base-responsive-pwa`: define the preparation state, locale-coherent initial render, and reliable first touch from the child entry buttons.
- `adventure-continuous-orchestration`: require one bounded welcome transition that reaches the first real activity without duplicate transitions or audio completion dependency.
- `star-guide-voice-text`: make welcome narration optional and non-blocking while retaining the approved audio mapping and visible text fallback.
- `internationalization-contract`: require the initial entry surface to use the saved/effective locale before controls become available, without mixed-language rendering.
- `qa-accessibility-experience-regressions`: add negative and positive Chromium evidence for delayed JavaScript, both entry paths, touch/click, and the first interactive activity under blocked external network.

## Impact

The affected surface is the existing static/PWA Inicio, welcome orchestration, localization initialization, and narration coordination in the frontend. The change may add or adjust local browser tests and evidence capture, but introduces no API, backend, persistence, privacy, infrastructure, Pages, workflow, or audio-asset changes. Existing exercise generation, progression semantics, guest isolation, approved audio manifest, and private-staging contract remain dependencies and are not redefined.
