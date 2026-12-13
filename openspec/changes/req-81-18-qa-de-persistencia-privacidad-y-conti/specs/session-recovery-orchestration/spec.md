# Spec Delta

## ADDED Requirements

### Requirement: La QA recupera cada fase sin duplicar evidencia
La QA SHALL interrumpir y recargar ciclos sintéticos en cada fase vigente, verificar que se retoma el checkpoint correspondiente y demostrar que historial, evidencia y cierre no se duplican.

#### Scenario: Recuperar un ciclo interrumpido en cada fase
- **DADO** un ciclo sintético interrumpido en calentamiento, entrenamiento o estiramiento
- **CUANDO** se recarga la aplicación
- **ENTONCES** se retoma el mismo checkpoint, fase y actividad, sin duplicar evidencia ni cierre
