# Spec Delta

## ADDED Requirements

### Requirement: Separa evidencia inicial, reintentos y refuerzo

El motor SHALL fijar el resultado de `firstAttemptCorrect` en la primera respuesta de cada pregunta y SHALL mantenerlo separado de intentos posteriores, pistas y ejercicios de refuerzo. Solo las cuatro preguntas evaluables existentes SHALL alimentar estrellas, dominio, desbloqueos y el resumen de ronda.

#### Scenario: Falla y acierta después
- **GIVEN** una pregunta evaluable recibe una respuesta incorrecta y luego una correcta
- **WHEN** se cierra la pregunta
- **THEN** `firstAttemptCorrect` permanece `false`, el niño puede continuar y el resumen inicial no aumenta por el acierto tardío

#### Scenario: Refuerzo no evaluable
- **GIVEN** el motor inicia un ejercicio equivalente de refuerzo
- **WHEN** se registra su resultado
- **THEN** no añade una pregunta evaluable, no modifica estrellas, dominio, desbloqueos ni factores de cobertura

### Requirement: Conserva la estructura y reglas de evaluación de la ronda

La integración del feedback SHALL conservar una demostración y exactamente cuatro preguntas evaluables con tres opciones cada una, reintentos sin límite, repaso excluido del dominio, tabla 1 con umbral `>=3/4`, tablas 2–10 con dos de las últimas tres rondas calificadas y siete factores `b` inicialmente correctos, estrellas entre 0 y 4, desbloqueos no regresivos y ninguna tabla 11.

#### Scenario: Ronda sin pregunta adicional
- **GIVEN** se ofrece apoyo y refuerzo durante una ronda
- **WHEN** el niño completa la secuencia
- **THEN** siguen existiendo una demostración y cuatro preguntas evaluables, y el refuerzo no se presenta como quinta pregunta

#### Scenario: Progresión inmutable
- **GIVEN** se usan pistas, reintentos y un refuerzo antes del cierre
- **WHEN** se calculan el resultado y el progreso
- **THEN** se aplican las reglas vigentes, el repaso queda excluido, las estrellas están entre 0 y 4, los desbloqueos no retroceden y no aparece la tabla 11
