# Spec Delta

## ADDED Requirements

### Requirement: Aventura presenta las tres variantes de Patrones en su contexto

La ruta normal de Aventura SHALL poder presentar reconocer la regla, continuar el patrón y completar un hueco interior como actividades de la familia Patrones. La tarjeta SHALL conservar la variante y su representación durante los reintentos, volver al mismo ciclo al completar u omitir según la política existente y mantener el resultado fuera de estrellas, dominio y desbloqueos evaluables.

#### Scenario: El niño reconoce la variante presentada
- **DADO** un niño invitado que entra a Aventura mediante `Jugar` o `Continuar`
- **CUANDO** el ciclo selecciona una actividad de Patrones
- **ENTONCES** la tarjeta identifica si debe reconocer la regla, continuar la secuencia o completar el hueco interior, sin abrir un catálogo infantil obligatorio

#### Scenario: La actividad conserva su posición y vuelve al ciclo
- **DADO** una actividad de completar con un hueco interior o de continuar con hueco final
- **CUANDO** el niño falla y después acierta mediante los controles visibles
- **ENTONCES** la tarjeta conserva su posición durante el fallo, avanza una sola vez al completar y el ciclo mantiene el resultado como práctica contextual no evaluable
