# Proposal

## Why

The Angular pilot delivered by #288 is not a migration: it replaces the real game with a small invented exercise and leaves the legacy runtime as the only complete product. This change establishes one Angular frontend that preserves the current Manzana, Ruedas and Trío experience, including its visual composition, stateful interactions, audio, languages and navigation, so the technology can change without changing the child-facing product.

## What Changes

- Use `4804ddf99d1b17175510335dac7221f82d49fb59` as the effective legacy frontend reference and record the reference SHA in the migration evidence.
- Replace the Angular 1×4 pilot with an Angular shell that presents the existing game structure, styles, assets and translations and connects the existing domain engines through typed Angular services/components.
- Migrate the map, shared navigation, home/levels, Manzana, Ruedas and Trío entry points and all existing scene phases, corrections, retries, counts, series, reviews, optional challenges, audio and local progress behavior.
- Reuse the existing CSS, SVG/WAV/MP3 resources, i18n catalog, audio routing, progression, session and evaluation modules; do not alter API, backend, session or persistence contracts.
- Add focused parity tests and evidence for all three worlds in ES/EN/PT, desktop/mobile, pointer/drag, error/correction, count/audio, retry/audio-off and navigation-touch guards.
- Keep the legacy tree intact until the complete Angular candidate is proven. Prepare the retirement inventory and a single Angular staging artifact; do not merge or deploy production.

## Capabilities

### New Capabilities

- `angular-legacy-parity-frontend`: Angular presentation and orchestration of the complete existing Múltiplo frontend without child-facing behavior drift.

### Modified Capabilities

- `angular-pilot-round-experience`: replace the rejected pilot contract with a real migration of the reference scene and shared framework.
- `world-map-entry`: preserve and expose the existing map and three-world navigation from Angular.
- `apple-world-early`: preserve all existing Manzana scene phases and interactions in the Angular runtime.
- `wheel-world-correction`: preserve all existing Ruedas phases, correction and retry behavior in Angular.
- `mundo-trio`: preserve all existing Trío phases, drag/count/audio and completion behavior in Angular.
- `internationalization-contract`: preserve ES/EN/PT behavior through the Angular shell.
- `narration-audio-player`: preserve real audio playback/fallback behavior and timing signals.

## Impact

Affected code is the new `frontend/` Angular application, its build inputs, focused parity tests and migration evidence. Existing `js/`, `css/`, `assets/`, API clients, local storage keys and backend/Pages workflows remain unchanged during development. The final candidate is a single static Angular artifact for the existing private Staging LAN service; production and public publication are out of scope.
