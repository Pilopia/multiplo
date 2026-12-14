# Spec Delta

## ADDED Requirements

### Requirement: Aventura presenta y bloquea las actividades B07

La ruta normal de Aventura SHALL poder presentar las plantillas B07 en una actividad obligatoria compatible con el plan nuevo, conservando su payload durante los reintentos. Un error SHALL mantener índice y actividad; solo una respuesta válida SHALL habilitar un único avance. Las sesiones históricas que no contienen B07 SHALL conservar su plantilla y tratamiento.

#### Scenario: Error y acierto en B07
- **DADO** un plan nuevo con una actividad B07 visible
- **CUANDO** el niño elige una opción incorrecta y luego la correcta
- **ENTONCES** el error conserva la actividad sin avance, el acierto habilita `Continuar` y la transición ocurre una sola vez

### Requirement: B07 conserva entrada normal y feedback accesible

La actividad B07 SHALL iniciarse desde `Jugar` o `Continuar`, ofrecer controles de clic, toque y teclado con foco visible y texto equivalente aunque falle el audio. La tarjeta SHALL limpiar el feedback al cambiar de actividad y no SHALL depender de color, sonido, velocidad o arrastre.

#### Scenario: El recorrido visible completa B07
- **DADO** un invitado que entra por la ruta normal en un viewport móvil
- **CUANDO** navega con controles visibles y completa una actividad B07
- **ENTONCES** puede responder con teclado o toque, observa feedback textual y avanza sin desbordamiento horizontal ni solicitudes externas
