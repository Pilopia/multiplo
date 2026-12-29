## 1. Core model (implemented; not yet playable)
- [x] Model the ten scenes, inverse layouts and guided counting, with visible prompts for es-419, en-US and pt-BR.
- [x] Model mixed review and series, retry, phase order, the chick trigger and seeded ten-corral final.
- [x] Test the full progression including wrong answers, duplicate input and state recovery.

## 2. Playground, common map and delivery (reconciled)
- [x] Use common frame and scene-specific graphics; wire counting highlights, touch, feedback and accessible local gameplay (`js/mundo-trio-art.js`, `js/mundo-trio-ui.js`, `tests/mundo-trio-e2e.test.js`).
- [x] Route approved voice and effects; verify count synchronization and chick triggered once by a correct answer (`js/mundo-trio-audio.js`, `tests/mundo-trio-audio.test.js`, `tests/mundo-trio-plan.test.js`).
- [x] Wire independent local storage/profile and direct map entry; confirm medals remain selectable and reduced motion is respected (`js/mundo-trio-state.js`, `js/app.js`, `js/world-map.js`, `css/styles.css`).
- [x] Verify end to end in local/private Chromium on narrow and larger viewports in es-419, en-US and pt-BR, with and without sound (`tests/mundo-trio-e2e.test.js`: 3/3). No deployment from this change.
