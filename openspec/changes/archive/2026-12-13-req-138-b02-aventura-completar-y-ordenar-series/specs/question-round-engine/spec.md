# Spec Delta

## ADDED Requirements

### Requirement: El adaptador de series reutiliza respuesta, foco y avance único

Para actividades de series, la tarjeta SHALL consumir el payload de producto
completo, conservar el estado de respuesta durante los reintentos y mantener el
foco en el control relevante tras una acción. Un error SHALL registrar feedback
sin convertirlo en acierto; una respuesta correcta SHALL fijar el resultado y
permitir exactamente una transición posterior. La tarjeta SHALL permanecer
operable por teclado y toque, sin depender de color, audio o arrastre.

#### Scenario: Un error conserva el intento y el foco
- **DADO** una actividad de serie visible en la entrada normal de Aventura
- **CUANDO** el niño selecciona una opción incorrecta o comprueba un orden incorrecto
- **ENTONCES** la tarjeta conserva el estado editable, anuncia el error y deja el foco en un control utilizable

#### Scenario: Un acierto permite un único avance
- **DADO** una actividad de serie completada u ordenada correctamente
- **CUANDO** el niño comprueba y pulsa continuar más de una vez
- **ENTONCES** el resultado se fija y la aventura avanza una sola vez sin duplicar la actividad
