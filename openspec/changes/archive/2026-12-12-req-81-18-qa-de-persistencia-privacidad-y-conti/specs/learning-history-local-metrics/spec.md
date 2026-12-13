# Spec Delta

## ADDED Requirements

### Requirement: La QA demuestra procedencia y separación de evidencia
La QA SHALL comparar la evidencia pedagógica histórica, la evidencia de continuidad y los elementos cosméticos con sus procedencias, sin convertir recompensas o cosmética en dominio ni perder historial válido durante una migración.

#### Scenario: Conservar procedencia sin fabricar dominio
- **DADO** un perfil sintético con historial clásico, evidencia pedagógica y recompensas cosméticas
- **CUANDO** se migra y se recupera después de recargar
- **ENTONCES** cada registro conserva su procedencia y categoría, no se fabrica dominio y no se mezclan categorías
