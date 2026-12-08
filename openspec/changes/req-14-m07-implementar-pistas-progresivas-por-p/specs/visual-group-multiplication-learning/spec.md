# Spec Delta

## ADDED Requirements

### Requirement: La representación visual ofrece pistas progresivas dirigidas

La representación SHALL derivar las pistas de la convención `a×b = a` grupos de `b`, sin cambiar la operación, las alternativas ni la demostración. SHALL poder resaltar grupos existentes, mostrar conteos parciales y presentar la explicación completa en el nivel autorizado por el motor.

#### Scenario: Grupos visibles se resaltan como primera ayuda
- **GIVEN** una pregunta clásica cuyos grupos ya están visibles
- **WHEN** el niño pide la primera pista
- **THEN** se resaltan las `a` agrupaciones de `b` sin añadir el producto escrito

#### Scenario: Conteo parcial deja un hueco
- **GIVEN** una pregunta clásica en la segunda pista
- **WHEN** se presenta la ayuda visual
- **THEN** aparecen los conteos acumulados hasta `(a-1)×b` y un hueco final, incluido el caso `1×1`

#### Scenario: Cinco grupos de seis no se invierten
- **GIVEN** la operación `5×6`
- **WHEN** se muestran grupos y conteos de la pista
- **THEN** la vista principal contiene cinco grupos de seis y `6, 12, 18, 24, 30`; una orientación alternativa, si se muestra, está rotulada como seis grupos de cinco y termina en el mismo producto

#### Scenario: Escala visual para el límite superior
- **GIVEN** la operación `10×10`
- **WHEN** se muestran las pistas en una vista responsive
- **THEN** las agrupaciones y conteos siguen siendo legibles y no producen desbordamiento horizontal ni cambian la matemática
