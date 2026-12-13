# Spec Delta

## ADDED Requirements

### Requirement: La QA prueba checkpoints, migración y degradación local
La QA SHALL cubrir checkpoints válidos, recuperación repetida, migración de historial clásico y almacenamiento fallido usando datos sintéticos, sin crear resultados ni finalizaciones ficticias.

#### Scenario: Migrar un perfil con historial clásico
- **DADO** un perfil sintético con historial clásico válido
- **CUANDO** se migra y se recupera el checkpoint
- **ENTONCES** conserva desbloqueos y procedencia, no fabrica dominio y una segunda migración no duplica evidencia
