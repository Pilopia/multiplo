# Spec Delta

## ADDED Requirements

### Requirement: Las pistas de una pregunta clásica progresan sin alterar la evaluación

El motor SHALL mantener por pregunta un nivel de pista monotónico entre 0 y 3. La primera solicitud SHALL mostrar grupos de `b` sin escribir el producto; la segunda SHALL mostrar el conteo acumulado hasta `(a-1)×b` y un hueco final; la tercera SHALL mostrar la explicación completa solo después de una solicitud adicional o un intento fallido de refuerzo. Las solicitudes repetidas SHALL quedar limitadas a nivel 3 y SHALL conservar el enunciado y las tres opciones.

#### Scenario: Primera pista sin respuesta final
- **GIVEN** un ejercicio clásico sin resolver con factores `a` y `b`
- **WHEN** el jugador solicita la primera pista
- **THEN** se muestran `a` grupos de `b` y no se escribe el producto final; si los grupos ya estaban visibles, la agrupación se resalta como nivel 1

#### Scenario: Segunda pista incompleta
- **GIVEN** un ejercicio clásico sin resolver en nivel de pista 1
- **WHEN** el jugador solicita otra pista
- **THEN** se muestra una secuencia acumulada consistente hasta `(a-1)×b` con un hueco final, y para `a=1` se muestra un grupo dejando el total por completar

#### Scenario: Explicación completa requiere acción adicional
- **GIVEN** un ejercicio en nivel de pista 2
- **WHEN** el jugador solicita una nueva pista o realiza un intento fallido de refuerzo
- **THEN** se muestra la explicación completa y la primera equivocación por sí sola no la muestra automáticamente

#### Scenario: Orientación dirigida de 5 por 6
- **GIVEN** el ejercicio `5×6`
- **WHEN** se muestran sus pistas
- **THEN** la orientación principal usa cinco grupos de seis y el conteo `6, 12, 18, 24, 30`, mientras cualquier alternativa usa explícitamente seis grupos de cinco y `5, 10, 15, 20, 25, 30` sin confundirlas

#### Scenario: Nivel monotónico y cambio de pregunta
- **GIVEN** una pregunta con nivel entre 0 y 3
- **WHEN** el jugador pulsa varias veces, repite la voz, responde o cambia de pregunta
- **THEN** el nivel solo avanza hasta 3, repetir la voz no lo incrementa y se reinicia únicamente al cambiar de pregunta

### Requirement: La ayuda conserva el primer intento y las invariantes de la ronda

El motor SHALL conservar `firstAttemptCorrect`, el acierto inicial, las estrellas, la regla de dominio y los desbloqueos independientemente del uso de pistas o de la corrección posterior de una respuesta. Un acierto posterior SHALL poder identificarse como acierto con ayuda sin convertirse en acierto inicial.

#### Scenario: Error inicial conservado
- **GIVEN** el jugador responde incorrectamente antes de pedir una pista
- **WHEN** resuelve correctamente después
- **THEN** el primer intento permanece incorrecto y la respuesta posterior no suma como acierto inicial

#### Scenario: Acierto inicial no mutado por ayuda posterior
- **GIVEN** una respuesta correcta en el primer intento
- **WHEN** el jugador solicita o repite una pista después
- **THEN** el acierto inicial, las estrellas y el dominio permanecen sin cambios

#### Scenario: Límites de factores
- **GIVEN** los ejercicios `1×1` o `10×10`
- **WHEN** se solicita cada nivel de pista
- **THEN** las representaciones son matemáticamente válidas, no revelan antes de tiempo el total y nunca alteran las alternativas ni el resultado de la ronda
