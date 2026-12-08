# Spec Delta

## ADDED Requirements

### Requirement: Registra el uso de pistas sin reescribir la evaluación inicial

El historial local por pregunta SHALL registrar `hintShown`, el nivel máximo alcanzado y si el acierto ocurrió con ayuda, sin modificar `firstAttemptCorrect`, el acierto inicial, las estrellas, la regla de dominio ni los desbloqueos. El registro SHALL permanecer local, tolerante a fallos y separado de la práctica no evaluable.

#### Scenario: Pista registrada con nivel máximo
- **GIVEN** una pregunta clásica con cero o más pistas solicitadas
- **WHEN** se registra la actividad de la pregunta
- **THEN** se conserva `hintShown` y el nivel máximo entre 0 y 3, aunque se pulse repetidamente o se repita la voz

#### Scenario: Acierto con ayuda diferenciado
- **GIVEN** el primer intento fue incorrecto y una respuesta posterior es correcta tras una pista
- **WHEN** se cierra la pregunta
- **THEN** se registra el acierto con ayuda, `firstAttemptCorrect` permanece falso y no se incrementa el dominio inicial

#### Scenario: Primer acierto preservado
- **GIVEN** el primer intento fue correcto y luego se usa una pista o se repite su voz
- **WHEN** se guarda la pregunta
- **THEN** `firstAttemptCorrect`, estrellas y dominio conservan el valor del primer intento

#### Scenario: Almacenamiento fallido
- **GIVEN** el almacenamiento local está bloqueado, lleno o corrupto
- **WHEN** se solicita o registra una pista
- **THEN** la experiencia continúa en memoria con texto y visuales, no se envían datos a red y el progreso existente permanece intacto

#### Scenario: Cambio de pregunta aísla el nivel
- **GIVEN** una pregunta terminó con cualquier nivel de pista
- **WHEN** comienza otra pregunta
- **THEN** la nueva pregunta inicia en nivel 0 y el historial conserva por separado el uso de la pregunta anterior
