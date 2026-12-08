# Spec Delta

## ADDED Requirements

### Requirement: La práctica conserva la convención visual dirigida de la demostración

La práctica SHALL reutilizar la convención `a×b = a grupos de b` y los recursos visuales aprobados por la demostración existente. Cuando presente un arreglo, SHALL indicar de forma visible si `a` representa filas o columnas y SHALL mantener la correspondencia entre grupos, suma repetida y producto.

#### Scenario: Reutiliza manzanas y orientación
- **GIVEN** se abre una práctica con `3×2`
- **WHEN** se renderiza la agrupación
- **THEN** aparecen tres grupos de dos usando `assets/objects/manzana.svg`, la suma `2+2+2=6` y una etiqueta explícita de filas o columnas

#### Scenario: Conserva la demostración clásica
- **GIVEN** el jugador vuelve desde la práctica a una ronda
- **WHEN** se muestra Aprende
- **THEN** Aprende mantiene una sola demostración no evaluable con su orientación dirigida y recursos existentes, sin incorporar el estado de exploración de la práctica

