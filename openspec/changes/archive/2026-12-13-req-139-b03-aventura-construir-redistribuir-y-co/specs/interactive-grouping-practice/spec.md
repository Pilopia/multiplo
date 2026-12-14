# Spec Delta

## ADDED Requirements

### Requirement: La tarjeta de Aventura ofrece tres variantes de agrupación

La tarjeta manipulable de Aventura SHALL ofrecer tres variantes materialmente distintas para un objetivo dirigido `a×b`: construir grupos desde cero, redistribuir un total fijo inicialmente desigual y completar un arreglo parcial. Cada variante SHALL conservar su tipo, objetivo y datos iniciales, y ninguna SHALL iniciar con la solución completa.

#### Scenario: Estado inicial de las tres variantes
- **DADO** un objetivo de tres grupos de dos y las tres variantes habilitadas
- **CUANDO** el niño abre cada tarjeta desde Aventura
- **ENTONCES** construir muestra cero elementos, redistribuir conserva seis elementos repartidos inicialmente de forma desigual y completar conserva elementos iniciales con posiciones vacías, sin mostrar una solución resuelta

#### Scenario: Las variantes no son solo cambios de texto
- **DADO** el mismo objetivo dirigido
- **CUANDO** se comparan las tres tarjetas antes de manipularlas
- **ENTONCES** cada una expone una configuración inicial y una acción principal distinta: añadir elementos, trasladar elementos del total fijo o llenar posiciones faltantes

### Requirement: Valida igualdad y permite corregir cada variante

La tarjeta SHALL aceptar una solución únicamente cuando contiene exactamente `a` grupos y cada grupo contiene exactamente `b` elementos, sin considerar suficiente que el total coincida. Un intento incorrecto SHALL conservar el estado manipulable, mostrar feedback comprensible y permitir corregirlo sin penalización.

#### Scenario: El total correcto no sustituye la igualdad
- **DADO** un objetivo de tres grupos de dos
- **CUANDO** el niño deja grupos con cantidades 1, 2 y 3 y comprueba
- **ENTONCES** la tarjeta rechaza el estado aunque el total sea seis, explica que los grupos deben ser iguales y permite modificarlo

#### Scenario: La igualdad correcta se acepta
- **DADO** el mismo objetivo y una construcción corregida a 2, 2 y 2
- **CUANDO** el niño comprueba nuevamente
- **ENTONCES** la tarjeta acepta una sola vez, muestra el total seis y permite continuar

### Requirement: Los controles manipulables son equivalentes y están separados del catálogo

La tarjeta SHALL permitir añadir/quitar o trasladar elementos mediante toque, clic y teclado, con foco y texto visibles, sin exigir arrastre. La navegación del catálogo SHALL usar controles separados de los controles de manipulación y no SHALL mover elementos ni cambiar de variante accidentalmente.

#### Scenario: Corrige con teclado y toque sin arrastrar
- **DADO** una tarjeta de redistribución con grupos desiguales
- **CUANDO** el niño traslada o añade/quita elementos usando teclado o toque y comprueba
- **ENTONCES** el estado lógico es equivalente al de clic, los elementos permanecen visibles y la respuesta puede corregirse sin arrastrar

#### Scenario: Catálogo y manipulación no se confunden
- **DADO** que la tarjeta y el catálogo están visibles
- **CUANDO** el niño navega entre actividades o variantes
- **ENTONCES** la navegación cambia de tarjeta sin ejecutar una acción de arrastre, traslado, añadir o quitar en la tarjeta anterior

### Requirement: La agrupación manipulable permanece no evaluable

El resultado de cualquiera de las tres variantes SHALL conservar su procedencia como práctica manipulable y SHALL quedar fuera de aciertos autónomos, dominio, estrellas y desbloqueos, manteniendo el juego invitado y el fallback textual si falla el audio local.

#### Scenario: Completar una variante no altera progreso
- **DADO** un jugador invitado que completa correctamente una tarjeta de redistribución
- **CUANDO** vuelve a la aventura y consulta su progreso
- **ENTONCES** el resultado no añade aciertos evaluables, estrellas ni desbloqueos, y la aventura continúa con su estado previo
