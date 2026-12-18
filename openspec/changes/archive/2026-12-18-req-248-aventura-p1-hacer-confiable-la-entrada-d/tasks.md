# Tasks

## 1. Entry readiness and single-flight transition

- [x] 1.1 Trace the existing Inicio, `Jugar gratis`, `Nueva aventura`, locale initialization, welcome, and first-activity callers; record the exact files/selectors and verify the inventory stays inside this Change's frontend scope.
- [x] 1.2 Implement the localized preparation state and readiness gate so child entry controls cannot advertise an uninstalled handler; verify each saved locale (`es-419`, `pt-BR`, `en-US`) has coherent visible text during and after the 2.4-second delay.
- [x] 1.3 Implement one-intent/single-flight handling for both child entry buttons and welcome `Continuar`; verify duplicate pointer/click/keyboard delivery produces one welcome, one cycle, and one first-activity transition.
- [x] 1.4 Remove or make unreachable any superseded eager-enable or independent welcome transition path; verify no duplicate navigation caller remains through targeted tests and code search.

## 2. Welcome, activity, and narration fallback

- [x] 2.1 Connect the bounded welcome continuation to the existing first-activity renderer without changing plan selection, answer validation, or progression; verify the visible activity includes its existing instruction and controls for both entry paths.
- [x] 2.2 Keep approved narration lookup and selection unchanged while making playback best-effort and cancelable; verify available, delayed, rejected, and failed audio outcomes preserve localized text and never block `Continuar` or the activity.
- [x] 2.3 Verify guest entry remains identity-free and adult controls remain outside the child route, using the existing identity and adventure contracts without adding persistence, API, or telemetry behavior.

## 3. Automated regression and browser evidence

- [x] 3.1 Add a negative local browser regression with a controlled 2.4-second initialization delay that fails if a visible entry control is actionable before readiness or if a lost first touch is silently discarded; verify it uses visible browser actions rather than internal function calls.
- [x] 3.2 Add positive Chromium coverage from `Jugar gratis` and `Nueva aventura` on a mobile touch viewport; verify one `Continuar` reaches the first interactive activity with its instruction and controls and records no duplicate transition.
- [x] 3.3 Add the same positive journey with narration available and with narration delayed/rejected/failed; verify text fallback, usable controls, no aggressive retry, and no external request.
- [x] 3.4 Run the relevant declared unit and E2E commands with external network blocked and synthetic fixtures; record command, exit status, SHA/artefact identity, viewport, and redacted trace or capture. Mark private staging and physical-device validation pending unless the current workflow explicitly executes them after merge.
- [x] 3.5 Run the native OpenSpec validation for this Change and verify every delta requirement has at least one scenario and the final implementation evidence does not claim an unexecuted staging, production, or public-URL check.

## Apply evidence

- Trace: `index.html` (`#entry-readiness-status`, `#btn-start-game`, `#btn-adventure-start`, `#btn-welcome-continue`); `js/app.js` (locale initialization, `initApp`, `beginChildEntry`, `finishWelcome`, `startAdventure`, `renderAdventureView`); `js/i18n-contract.js` (saved locale and new preparation/ready strings). No backend, API, identity, persistence, telemetry, or infrastructure callers were added.
- Unit: `npm run test:req248:unit`, `npm run test:req159:unit`, `npm run test:req158:unit`, `npm run test:req150:c02:unit` — all exit 0.
- Browser: `npm run test:req248:e2e` — exit 0; local Chromium, synthetic data, external requests blocked, mobile touch viewport 360x800, controlled 2400 ms initialization delay, audio available/delayed/rejected/failed, screenshots written under the test process's unique OS temp evidence directory.
- Candidate identity at Apply: worktree base `833c7529a46a4909181703aa03baea0d1e1f7ddc`; candidate remains uncommitted and will receive its immutable candidate SHA after Apply. No published-version evidence is used.
- Native validation: `openspec validate --changes "req-248-aventura-p1-hacer-confiable-la-entrada-d" --json` — 1/1 valid, no issues. Every delta spec contains Given/When/Then scenarios. Private staging, production/public URL, and physical-device validation remain pending and are not claimed.

## Correction evidence

- Correction applied for the reported candidate E2E failure: legacy browser fixtures that still expected `Jugar gratis → niveles` now follow the approved `Jugar gratis → bienvenida → primera actividad` contract; isolated Aprende/wardrobe checks retain their coverage through existing local test harnesses.
- Correction applied to the staging smoke fixture: `tests/staging-smoke-e2e.test.js` now follows `Jugar gratis → bienvenida → primera actividad` instead of the retired levels/Aprende path, with a unit guard preventing those selectors from returning.
- Revalidated with synthetic local data and external requests blocked: `npm run test:e2e` — 93/93 passed, exit 0; `npm run test:req248:unit` — 2/2 passed, exit 0; `npm run test:req248:e2e` — 2/2 passed, exit 0; `npm run test:req84:e2e` — 2/2 passed, exit 0.
- Corrective revalidation: `npm run test:req248:unit` — 3/3 passed, exit 0; local staging smoke — 1/1 passed, exit 0; `npm run test:req248:e2e` — 2/2 passed, exit 0; `npm run test:req84:e2e` — 2/2 passed, exit 0. The full local E2E rerun was 94/95 due to one unrelated concurrent accessory test failure; its isolated rerun passed 2/2.
- Legacy browser correction: `node --test --test-concurrency=1 tests/e2e-browser.test.js` — 10/10 passed, exit 0; the stale `Jugar gratis → niveles` and font-fallback assertions now follow `Jugar gratis → bienvenida → primera actividad`.
- Screenshots/artifacts were written only under unique OS temporary directories by the existing E2E harnesses. No staging, production, or public-URL evidence is claimed.
