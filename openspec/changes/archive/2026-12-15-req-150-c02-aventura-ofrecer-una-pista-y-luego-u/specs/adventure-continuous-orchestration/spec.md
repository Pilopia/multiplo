# Spec Delta

## ADDED Requirements

### Requirement: La ayuda de una actividad obligatoria sigue una secuencia voluntaria sin castigo

Tras dos errores consecutivos del mismo ejercicio obligatorio de Aventura, el flujo SHALL ofrecer una pista voluntaria que conserve el objetivo, la actividad y la recompensa previa, y que no revele directamente la respuesta. Si el niño usa esa pista y vuelve a fallar el mismo ejercicio, el flujo SHALL ofrecer una alternativa voluntaria más fácil del mismo objetivo. La alternativa SHALL conservar la procedencia asistida, no bajar el nivel persistente, no quitar estrellas ni desbloqueos, no iniciar un cronómetro y no registrar dominio autónomo. El contador de errores SHALL reiniciarse al cambiar de ejercicio.

#### Scenario: Dos errores ofrecen una pista que no revela la respuesta
- **DADO** un ejercicio obligatorio de Aventura que conserva su objetivo y aún no tiene una pista usada
- **CUANDO** el niño envía dos respuestas incorrectas consecutivas y elige ver la pista
- **ENTONCES** aparece una ayuda voluntaria que orienta la representación sin mostrar directamente la respuesta, la actividad y el objetivo permanecen iguales y no se pierde recompensa previa

#### Scenario: Fallar después de la pista ofrece una alternativa más fácil
- **DADO** el mismo ejercicio después de que el niño eligió ver la pista
- **CUANDO** vuelve a responder incorrectamente
- **ENTONCES** puede elegir una representación más fácil del mismo objetivo, sin perder estrellas, desbloqueos ni recompensa previa, y el intento asistido queda fuera del dominio autónomo

#### Scenario: Rechazar la ayuda conserva el control del niño
- **DADO** que la pista o la alternativa más fácil están disponibles
- **CUANDO** el niño decide continuar con el ejercicio o rechazar la oferta
- **ENTONCES** la aventura no castiga, no fuerza el cambio, no añade cronómetro y conserva el estado del ejercicio para seguir jugando

#### Scenario: Cambiar de ejercicio reinicia la secuencia
- **DADO** un ejercicio que acumuló errores o recibió una ayuda
- **CUANDO** el niño avanza legítimamente a otro ejercicio obligatorio
- **ENTONCES** el nuevo ejercicio comienza sin heredar el contador de errores, la pista usada ni la oferta de alternativa del ejercicio anterior

