# Spec Delta

## ADDED Requirements

### Requirement: Las actividades obligatorias conectadas comparten un contrato de resolución

Toda actividad obligatoria conectada a la aventura SHALL delegar la respuesta visible al validador de su propia familia y SHALL habilitar la transición solo después de una respuesta válida. Un error, una acción sin respuesta o una segunda acción posterior al acierto SHALL conservar el estado confirmado, el primer intento y la evidencia sin duplicarlos. El motor SHALL distinguir una actividad explícitamente opcional de una obligatoria; no SHALL convertir una plantilla obligatoria desconocida o incompleta en una actividad resuelta ni inventar opciones, factores o resultados.

#### Scenario: Una respuesta incorrecta no habilita avance

- **DADO** una actividad obligatoria conectada de cualquier familia con su tarjeta visible
- **CUANDO** el niño responde incorrectamente y pulsa `Continuar`
- **ENTONCES** el validador conserva el payload y el índice, registra el intento real sin éxito y mantiene bloqueada la transición

#### Scenario: Una respuesta válida habilita un único avance

- **DADO** la misma actividad obligatoria después de un error
- **CUANDO** el niño responde correctamente y pulsa `Continuar` más de una vez
- **ENTONCES** el resultado se fija, la aventura avanza una sola vez y no duplica evidencia ni actividad

#### Scenario: Plantilla obligatoria desconocida no simula resolución

- **DADO** un payload obligatorio sin plantilla, validador o datos suficientes
- **CUANDO** se carga la tarjeta desde la entrada normal de Aventura
- **ENTONCES** no se fabrica una actividad ni una respuesta correcta, no se registra aprendizaje y se ofrece una salida segura al niño

#### Scenario: La omisión queda limitada a retos opcionales

- **DADO** un reto marcado como opcional y una actividad obligatoria conectada
- **CUANDO** el niño omite el reto y trata de omitir la actividad obligatoria
- **ENTONCES** solo el reto opcional se omite sin penalización; la actividad obligatoria permanece pendiente y no cambia la evidencia
