# Spec Delta

## ADDED Requirements

### Requirement: Excluye la práctica manipulable del motor evaluable

El motor SHALL tratar la práctica de agrupaciones como actividad opcional no evaluable. Su entrada y salida SHALL conservar intacta la secuencia de una demostración y exactamente cuatro preguntas, y ningún resultado de construcción SHALL entrar en aciertos iniciales, repaso, factores de dominio o estrellas.

#### Scenario: La práctica no añade preguntas
- **GIVEN** una ronda tiene su demostración y cuatro preguntas evaluables
- **WHEN** el jugador abre, completa o abandona la práctica opcional
- **THEN** la ronda continúa con las mismas cuatro preguntas y no aparece una quinta pregunta ni un acierto adicional

#### Scenario: El resultado de práctica no contamina dominio
- **GIVEN** el jugador resuelve correctamente una construcción con factores pendientes
- **WHEN** se cierra la práctica y se genera o cierra una ronda
- **THEN** los factores cubiertos, el resultado de repaso y el umbral de la ronda dependen solo de respuestas evaluables de primer intento

