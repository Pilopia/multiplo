# Spec Delta

## ADDED Requirements

### Requirement: La tarjeta completa series con el hueco declarado

La tarjeta de Aventura SHALL representar una serie ascendente o una serie con
hueco interior usando el `gapIndex` y la solución del payload recibido. SHALL
mostrar una única posición vacía cuando corresponda, ofrecer las opciones
disponibles y aceptar únicamente el valor que reconstruye la secuencia según el
paso y la dirección declarados; no SHALL fijar la posición del hueco a un índice
constante.

#### Scenario: Completa una serie ascendente con hueco final
- **DADO** un payload ascendente cuyo hueco está en la última posición
- **CUANDO** el niño elige el valor que continúa el paso positivo
- **ENTONCES** la tarjeta marca la respuesta válida y permite avanzar una sola vez

#### Scenario: Completa un hueco interior en su posición real
- **DADO** un payload de serie con un hueco interior distinto de la posición 1
- **CUANDO** el niño elige el término que conserva el paso de la serie
- **ENTONCES** se valida la posición y el valor del payload, sin asumir otro índice

### Requirement: La tarjeta ordena series descendentes sin arrastre

La variante descendente SHALL mostrar sus términos desordenados y SHALL ofrecer
controles semánticos equivalentes para mover cada término a izquierda/derecha o
arriba/abajo. La comprobación SHALL aceptar solo la secuencia completa que sigue
el paso descendente firmado del payload; un orden incorrecto SHALL conservar los
términos y el intento para corregirlo, sin avanzar ni penalizar.

#### Scenario: Ordena una serie descendente con controles
- **DADO** una serie descendente desordenada con solución única
- **CUANDO** el niño mueve los términos con controles de teclado o toque y comprueba
- **ENTONCES** solo el orden descendente válido habilita avanzar

#### Scenario: Conserva un orden descendente incorrecto
- **DADO** una serie descendente que aún no está en el orden correcto
- **CUANDO** el niño comprueba la respuesta
- **ENTONCES** se muestra feedback de error, el orden y el foco quedan disponibles y el intento puede corregirse
