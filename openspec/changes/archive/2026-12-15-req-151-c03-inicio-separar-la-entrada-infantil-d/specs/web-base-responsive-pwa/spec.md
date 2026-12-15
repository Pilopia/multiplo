# Spec Delta

## MODIFIED Requirements

### Requirement: Base views expose the approved MVP structure

The web experience SHALL expose an understandable static skeleton for inicio/niveles, aprende, juego and fin de ronda, with Spanish labels and primary controls visible even though the learning and scoring logic belongs to later changes. Before the player starts the guided flow, Inicio SHALL show the approved star, the Múltiplo name, `Jugar gratis` or `Continuar` as the primary child action, and one explicit adult entry labeled `Opciones para adultos`; choosing the adult entry SHALL open one separate access surface with explicit adult Google, child credential, child recovery, account and synchronization options. The level grid SHALL remain hidden until the welcome flow is continued or completes. Identity SHALL not be a prerequisite for the game. Mundo 1 MAY offer the optional interactive grouping practice as an approved reachable surface within the learning flow; that practice SHALL NOT replace, duplicate or add a fifth base view, and returning from it SHALL return to an approved base view without entering the evaluable round implicitly. Adult controls SHALL not be rendered as controls mixed into the child game surface.

#### Scenario: Render the four base views
- **GIVEN** a user opens the Múltiplo web experience before game logic is integrated
- **WHEN** the base experience is rendered and the user follows its primary navigation actions
- **THEN** the user can reach the inicio/niveles, aprende, juego and fin de ronda skeletons without encountering an unapproved additional screen

<!-- [REMOVED] Superseded by the mobile-primary-action scenario below. -->
#### Scenario: Render the simplified initial view
- **GIVEN** the player opens the Múltiplo web experience with the page finished loading
- **WHEN** no Jugar gesture has occurred in the current visit
- **THEN** the player sees the star, the Múltiplo name, `Jugar gratis` and `Guardar mi progreso`, and does not see the level grid

#### Scenario: Reveal levels after the welcome
- **GIVEN** the player has started the welcome from Jugar
- **WHEN** the player continues before the welcome clip ends or the welcome finishes normally
- **THEN** the selection of levels becomes visible exactly once and the player can choose an available table

#### Scenario: Start an available level
- **GIVEN** the level selection is visible and a table is available
- **WHEN** the player chooses that table
- **THEN** the corresponding partida starts, while blocked tables remain unavailable

<!-- [REMOVED] Superseded by the separated adult-entry scenarios below. -->
#### Scenario: Offer one optional identity surface without blocking the game
- **GIVEN** the player is on Inicio
- **WHEN** the player chooses `Guardar mi progreso`
- **THEN** one access surface shows `Continuar con Google (adulto)`, `Iniciar sesión infantil` and `Recuperar acceso infantil`; choosing `Jugar gratis` does not issue authentication requests or require an account

#### Scenario: Reach and leave optional grouping practice
- **GIVEN** the player is in Mundo 1 and chooses the optional practice entry
- **WHEN** the practice surface is opened, then the player abandons or finishes the exploration and returns
- **THEN** the player can build the practice without entering an evaluable question, and navigation returns to an approved base view without creating a fifth base view or changing the round state

#### Scenario: La acción infantil es principal en móvil
- **GIVEN** un invitado abre Inicio en un viewport de 360 px
- **WHEN** observa las acciones disponibles y pulsa `Jugar gratis` o `Continuar`
- **THEN** la acción infantil es la principal, abre el juego sin cuenta ni interacción adulta y no presenta controles adultos mezclados con la superficie del juego

#### Scenario: La entrada adulta es separada y recuperable
- **GIVEN** un adulto abre `Opciones para adultos` desde Inicio
- **WHEN** vuelve mediante teclado o el control de retorno
- **THEN** regresa a Inicio con foco visible en `Opciones para adultos`, mientras la superficie infantil conserva únicamente su acción de juego
