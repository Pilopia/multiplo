# Spec Delta

## ADDED Requirements

### Requirement: La QA verifica recompensas locales idempotentes y separadas
La QA SHALL comprobar que recargar o recuperar un perfil invitado conserva sus recompensas y preferencias sin duplicarlas, y que la evidencia pedagógica permanece separada de la cosmética.

#### Scenario: Persistir progreso, preferencias y recompensas del invitado
- **DADO** un perfil invitado sintético con progreso local, preferencias y recompensas
- **CUANDO** se recarga o se recupera tras una interrupción
- **ENTONCES** conserva progreso, preferencias y recompensas, no duplica recompensas y mantiene separadas evidencia pedagógica y cosmética
