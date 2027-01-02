# Angular legacy parity frontend

## Requirements

### Requirement: Angular serves the complete legacy product surface
The frontend SHALL render the existing Múltiplo map, home, shared frame and the Manzana, Ruedas and Trío worlds from one Angular application, without an alternate pilot-only route or invented exercise.

#### Scenario: The entry surface matches the legacy entry surface
- **GIVEN** the candidate is opened with an empty local storage
- **WHEN** the child reaches the game entry
- **THEN** the same map, headings, illustrations, controls, colors, typography, language selector and navigation destinations as the legacy reference are visible
- **AND** no unimplemented destination or pilot-only screen is offered

### Requirement: Existing scene behavior is preserved
Each migrated world SHALL preserve its existing scene data, evaluation, state transitions, touch/click controls, drag/drop, correction, retry, continuation, local progress and completion behavior.

#### Scenario: Each world completes through its real controls
- **GIVEN** a child enters Manzana, Ruedas or Trío
- **WHEN** the child follows the visible controls, including drag or touch where the legacy scene requires it
- **THEN** the same scene phases, feedback, counts, series/review/retos and destination are reached as in the legacy reference
- **AND** no test calls an internal engine method to simulate progress

### Requirement: Shared Angular presentation does not duplicate world controls
The Angular application SHALL use one shared frame/navigation/audio/state boundary while world adapters provide only scene-specific data, art, interaction/evaluation signals and copy.

#### Scenario: Shared controls remain stable between phases
- **GIVEN** a scene changes phase at the same viewport
- **WHEN** the child continues, retries, answers or returns later
- **THEN** the shared frame, action hierarchy, focus behavior and reserved continuation area remain stable
- **AND** a touch on `Continuar` cannot answer the next screen

### Requirement: Localization and audio remain real
The candidate SHALL preserve the existing ES/EN/PT editorial strings, audio routing, timing/count highlights and no-audio fallback.

#### Scenario: The same world works in all supported locales
- **GIVEN** the child selects ES, EN or PT
- **WHEN** the child plays a complete world with audio enabled and disabled
- **THEN** visible copy, labels, scene audio, count synchronization and fallback text match the legacy behavior for that locale
- **AND** audio playback is verified by browser media events or equivalent observable playback evidence, not only by HTTP availability

### Requirement: Parity evidence binds reference and candidate
The change SHALL record the reference SHA, candidate SHA, viewport, locale, scene/phase and evidence for visual and functional comparisons before any staging cut.

#### Scenario: A discrepancy is either justified or blocks completion
- **GIVEN** reference and Angular screenshots or interaction traces differ
- **WHEN** the evidence is reviewed
- **THEN** the difference is explicitly classified as authorized by #288/#289 or the candidate remains incomplete

### Requirement: Legacy retirement is gated
The legacy runtime SHALL remain available in the branch until all three worlds pass parity. Retirement SHALL list retained resources and remove only proven-exclusive routes after explicit cut authorization.

#### Scenario: Rollback remains possible
- **GIVEN** the Angular candidate is prepared for private staging
- **WHEN** the artifact is cut over
- **THEN** the pre-cut reference SHA and artifact remain available for rollback
- **AND** Pages, production, backend, database, session contracts and other projects are unchanged
