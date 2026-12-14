# Spec Delta

## ADDED Requirements

### Requirement: Ofrece arrastre opcional equivalente para series y agrupaciones

Las tarjetas de Aventura SHALL permitir arrastrar un término para reordenar una
serie y arrastrar un objeto para trasladarlo entre agrupaciones cuando exista
un destino válido. Cada gesto aceptado SHALL producir el mismo estado lógico,
comprobación y resultado que la acción equivalente mediante botones o controles
de toque/teclado; los controles alternativos SHALL permanecer disponibles y el
arrastre no SHALL ser obligatorio.

#### Scenario: Ordena una serie por arrastre o controles equivalentes

- **DADO** una serie desordenada con una única solución
- **CUANDO** el niño reordena sus términos arrastrándolos o usando los botones
- **ENTONCES** ambas rutas producen el mismo orden, pasan por el mismo
  validador y permiten continuar una sola vez cuando la solución es correcta

#### Scenario: Redistribuye una agrupación por arrastre o controles

- **DADO** una agrupación con objetos repartidos de forma desigual y un destino
  válido
- **CUANDO** el niño traslada un objeto arrastrándolo o usando los controles de
  mover/trasladar
- **ENTONCES** ambas rutas producen la misma distribución, pasan por la misma
  comprobación de igualdad y conservan la alternativa sin arrastre

### Requirement: Un arrastre cancelado o inválido no muta el estado confirmado

La tarjeta SHALL tratar como no-op un arrastre cancelado, soltado fuera de un
destino válido o incompatible con la variante. El gesto no SHALL perder el
elemento, cambiar el orden o distribución confirmados, registrar un acierto,
alterar el progreso ni impedir que el niño use después un destino válido.

#### Scenario: Suelta fuera y después usa un destino válido

- **DADO** una agrupación con un objeto seleccionable y sus destinos visibles
- **CUANDO** el niño arrastra el objeto fuera de un destino y luego lo arrastra
  a un destino válido
- **ENTONCES** el primer gesto no cambia ni pierde el objeto y el segundo lo
  mueve una sola vez, con una única comprobación del nuevo estado

#### Scenario: Cancela una serie sin cambiar el orden

- **DADO** una serie desordenada y un término en proceso de arrastre
- **CUANDO** el niño cancela el gesto o lo suelta fuera de una posición válida
- **ENTONCES** los términos permanecen en su orden previo, el intento sigue
  editable y los botones de reordenación continúan operables
