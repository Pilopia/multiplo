# Spec Delta

## ADDED Requirements

### Requirement: La QA verifica aislamiento, reset contractual y migración de progreso
La QA SHALL ejercitar dos perfiles locales sintéticos, sus cambios o reinicios permitidos por el contrato vigente y la migración de progreso, verificando que no se mezclan progreso, preferencias ni desbloqueos.

#### Scenario: Aislar dos perfiles locales
- **DADO** dos perfiles locales sintéticos con progreso y preferencias distintas
- **CUANDO** alternan o reinician sus datos según el contrato vigente
- **ENTONCES** cada perfil conserva únicamente su progreso y preferencias, sin mezclar ni retroceder desbloqueos
