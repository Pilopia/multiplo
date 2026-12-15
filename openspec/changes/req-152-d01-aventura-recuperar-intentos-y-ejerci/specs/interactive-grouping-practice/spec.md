# Spec Delta

## ADDED Requirements

### Requirement: La agrupación conserva su estado parcial entre recargas
Cuando una agrupación se usa dentro de Aventura, el sistema SHALL identificar la variante, objetivo dirigido, elementos o posiciones confirmados, intento, ayudas y feedback de la tarjeta en el checkpoint local del ciclo. Al volver, SHALL restaurar ese estado sin completar automáticamente la solución ni cambiar la orientación `a×b = a grupos de b`.

#### Scenario: Recupera elementos de una agrupación incompleta
- **DADO** una tarjeta `3×2` con dos grupos parcialmente construidos y una ayuda visible
- **CUANDO** el niño recarga y vuelve por la entrada normal de Aventura
- **ENTONCES** se muestran la misma variante, objetivo, elementos confirmados y ayuda, y la tarjeta permanece pendiente hasta una acción real del niño

#### Scenario: Feedback incorrecto permanece corregible
- **DADO** una tarjeta con grupos desiguales cuyo total coincide y un feedback de corrección ya mostrado
- **CUANDO** se recupera la actividad
- **ENTONCES** se conserva el feedback y el estado manipulable, se permite corregirlo y no se registra un nuevo intento solo por rehidratar

### Requirement: La actividad de agrupación hace guardado automático local por interacción
Cada modificación confirmada de grupos, elementos, posición, ayuda, comprobación o resolución SHALL actualizar el checkpoint local activo. La actividad SHALL continuar funcionando en memoria si el almacenamiento falla y SHALL permanecer fuera de estrellas, dominio y desbloqueos aunque se recupere correctamente.

#### Scenario: Reanudar después de una modificación confirmada
- **DADO** un niño que añade un elemento y confirma la modificación sin completar la tarjeta
- **CUANDO** recarga antes de salir de Aventura
- **ENTONCES** el elemento confirmado reaparece en la misma tarjeta y no se añade una estrella ni un resultado evaluable
