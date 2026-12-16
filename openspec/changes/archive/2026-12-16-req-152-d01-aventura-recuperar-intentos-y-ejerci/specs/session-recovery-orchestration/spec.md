# Spec Delta

## ADDED Requirements

### Requirement: Reanuda una actividad parcial con decisión de continuidad
Al reanudar una sesión, el sistema SHALL rehidratar la identidad estable de la actividad y el estado parcial confirmado dentro de la fase y posición recuperadas. SHALL exponer al recorrido infantil si puede continuar esa actividad; si no puede, SHALL conservar la sesión y ofrecer una nueva actividad sin inventar una resolución ni alterar el plan original.

#### Scenario: La aventura vuelve al mismo ejercicio parcial
- **DADO** un checkpoint válido de una aventura en `practice` con actividad, índice, intento y datos parciales confirmados
- **CUANDO** el niño entra por Inicio y elige continuar
- **ENTONCES** se muestra la misma actividad en la misma posición y puede continuar desde el estado parcial, sin regenerar el plan ni duplicar evidencia

#### Scenario: La actividad no continuable no fabrica un resultado
- **DADO** una sesión recuperada cuyo estado parcial no supera la validación de la mecánica
- **CUANDO** se intenta continuar
- **ENTONCES** la aventura conserva el plan y evidencia válidos, marca la actividad como no continuable y ofrece iniciar una actividad segura sin registrar acierto, error o cierre ficticio

### Requirement: Rehidrata intentos, ayudas y feedback de resolución
La recuperación SHALL conservar el orden y la identidad de los intentos, la ayuda usada y el feedback de resolución confirmado de la actividad. Una confirmación repetida tras recarga SHALL ser idempotente y no SHALL convertir una corrección posterior en un primer intento nuevo.

#### Scenario: Un intento corregido conserva su procedencia
- **DADO** un ejercicio con primer intento incorrecto, corrección posterior y una ayuda registrada
- **CUANDO** se recarga antes de la siguiente actividad
- **ENTONCES** se recuperan ambos intentos en orden, la ayuda y el feedback, y el primer intento continúa marcado como incorrecto
