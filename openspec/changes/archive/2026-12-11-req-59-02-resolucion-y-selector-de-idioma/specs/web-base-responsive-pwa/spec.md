# Spec Delta

## MODIFIED Requirements

### Requirement: Reuse approved assets and keep the foundation lightweight
The base experience SHALL reference the versioned mascot, reward-star and palette assets described in `docs/ASSETS.md`, and SHALL NOT require a backend, login, personal data, analytics, advertising, heavy framework, native app or unapproved user/settings screen. The approved language selector MAY be exposed in the header and settings surface, provided it remains part of the responsive PWA and does not block the guest game.

#### Scenario: Render with repository assets and no service dependency
- **GIVEN** the versioned assets are available in the repository
- **WHEN** the base identity and views are rendered
- **THEN** the experience can load its approved visual resources from the web application package and does not require a server API, account or third-party runtime service

#### Scenario: Keep the selector within the lightweight foundation
- **GIVEN** a user opens the header or settings surface
- **WHEN** the language selector is displayed
- **THEN** it uses the existing responsive web foundation, does not add a backend or heavy framework, and `Jugar gratis` remains available without identity
