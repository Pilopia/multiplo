# Spec Delta

## MODIFIED Requirements

### Requirement: Los controles manipulables son equivalentes y están separados del catálogo

La tarjeta SHALL permitir añadir/quitar o trasladar elementos mediante toque, clic y teclado, con foco y texto visibles, sin exigir arrastre. La navegación del catálogo SHALL usar controles separados de los controles de manipulación y no SHALL mover elementos ni cambiar de variante accidentalmente. Las tres variantes de sumas repetidas SHALL exponer acciones equivalentes: elegir un término o producto, añadir términos y comprobar la construcción.

#### Scenario: Corrige con teclado y toque sin arrastrar
- **DADO** una tarjeta de redistribución con grupos desiguales
- **CUANDO** el niño traslada o añade/quita elementos usando teclado o toque y comprueba
- **ENTONCES** el estado lógico es equivalente al de clic, los elementos permanecen visibles y la respuesta puede corregirse sin arrastrar

#### Scenario: Catálogo y manipulación no se confunden
- **DADO** que la tarjeta y el catálogo están visibles
- **CUANDO** el niño navega entre actividades o variantes
- **ENTONCES** la navegación cambia de tarjeta sin ejecutar una acción de arrastre, traslado, añadir o quitar en la tarjeta anterior

#### Scenario: Las acciones de sumas son accionables por teclado
- **DADO** que la tarjeta presenta las variantes completar, construir y asociar
- **CUANDO** el niño usa foco, teclado y confirmación para elegir `4`, construir `4 + 4 + 4` o asociar `12`
- **ENTONCES** cada acción actualiza y comprueba la representación correspondiente sin requerir arrastre ni una llamada de función externa

### Requirement: La agrupación manipulable permanece no evaluable

El resultado de cualquiera de las tres variantes SHALL conservar su procedencia como práctica manipulable y SHALL quedar fuera de aciertos autónomos, dominio, estrellas y desbloqueos, manteniendo el juego invitado y el fallback textual si falla el audio local.

#### Scenario: Completar una variante no altera progreso
- **DADO** un jugador invitado que completa correctamente una tarjeta de redistribución
- **CUANDO** vuelve a la aventura y consulta su progreso
- **ENTONCES** el resultado no añade aciertos evaluables, estrellas ni desbloqueos, y la aventura continúa con su estado previo

#### Scenario: Las tres variantes permanecen no evaluables
- **DADO** un jugador invitado que completa completar, construir o asociar una suma repetida
- **CUANDO** vuelve al ciclo y consulta su progreso
- **ENTONCES** ninguna variante añade dominio, estrella o desbloqueo y el estado previo permanece aislado
