# Design

## Reference and boundary

The effective legacy reference is `4804ddf99d1b17175510335dac7221f82d49fb59`, the latest `main` commit whose `dist/pages` build still uses the complete root `index.html`, `js/`, `css/` and `assets/` frontend while the rejected Angular pilot exists separately under `frontend/`. The reference inventory is taken from that tree and includes `js/app.js`, `mundo-manzana-early.js`, `mundo-ruedas-ui.js`, `mundo-trio-ui.js`, `world-map.js`, `i18n-contract.js`, `spoken-count.js`, audio modules, the three world CSS files and all referenced assets.

## Architecture

```text
Angular AppComponent
  ├─ SharedShellComponent (legacy shell markup, header, locale, views)
  ├─ WorldMapComponent (map state and entries)
  ├─ HomeComponent (levels/adult/local surfaces)
  ├─ SharedRoundFrameComponent (navigation, focus, continuation, audio status)
  └─ WorldHostComponent
       ├─ AppleWorldComponent
       ├─ WheelsWorldComponent
       └─ TrioWorldComponent

Existing domain modules remain the source of truth for plans, evaluation,
progression, storage keys, audio catalogs and scene-specific data. Angular
components consume explicit state/action adapters; they do not invent new
content or rewrite domain algorithms.
```

The first implementation step is a compatibility adapter for the complete legacy surface, using the exact reference shell and existing modules as inputs. It must be behind Angular components and a service boundary, not a second pilot. Focused scene components then own bindings and visible actions; the adapter is only retained where a legacy domain module is not yet presentation-free. The final artifact must have one Angular entry and one reachable game, with no pilot route.

## Reuse / modify / retire

- Reuse: `assets/`, all approved audio and translations, progression/session/auth/progress modules, scene plans and evaluation functions, legacy CSS tokens and world art.
- Modify: `frontend/` Angular configuration, shell/components/services, test harness and build artifact assembly; add explicit reference/candidate evidence.
- Retain during migration: all legacy entrypoints, scenes, CSS, tests and resources. They are the oracle and rollback source until parity is proven.
- Retire only after cut authorization: legacy runtime entry wiring and files proven exclusive to the replaced static entry. Keep any JS module/resource still imported by Angular or another product path.

## State and interaction

Angular owns view selection, locale selection, lifecycle and shared action signals. World adapters expose immutable snapshots and commands for enter, exit, continue, retry, answer, drag/drop and count. Audio is routed through the existing narration/audio player and reports `playing`, `ended`, `error` and fallback states. No API, local-storage key, backend or session schema changes.

## Verification and rollback

Before the staging cut, run legacy and Angular from the same reference/candidate checkout and capture matching viewports for map, entry, each world phase, error/retry, count and completion in ES/EN/PT. Run real browser journeys using visible controls, pointer/drag and audio media events. Keep the old artifact/image and reference SHA; staging is changed only after all focused parity checks pass. Production, Pages and workflows are not changed.
