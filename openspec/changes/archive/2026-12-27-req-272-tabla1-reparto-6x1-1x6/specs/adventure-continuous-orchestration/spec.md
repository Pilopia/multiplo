## ADDED Requirements

### Requirement: Puente jugable de 6 × 1 = 1 × 6 tras la introducción de la Tabla del 1

Al completar la introducción (`tabla-1-scene-v1`) desde **Nueva aventura**, el sistema SHALL anunciar la continuidad («Seguir jugando») y reemplazar los dos retos de formulario siguientes por el puente jugable `6 × 1 = 1 × 6` con transferencia a `4` manzanas, sin dropdowns ni botones competidores, con platos reconocibles incluso vacíos, ajuste en `360 × 740` sin scroll, persistencia local y soporte en `es-419`, `pt-BR` y `en-US`.

#### Scenario: El niño descubre las dos operaciones sin saber la tabla
- **GIVEN** un jugador invitado que entra por **Nueva aventura** y completa la introducción de la Tabla del 1 con sonido apagado
- **WHEN** pulsa la salida de celebración («Seguir jugando»), pone una manzana en cada uno de `6` platos mediante toque, arrastre o teclado, y luego pulsa la única acción «Juntar»
- **THEN** ve primero `6` platos con `1` manzana cada uno ligados a `6 × 1 = 6` y después las mismas `6` manzanas juntas en `1` plato ligadas a `1 × 6 = 6` y a `6 × 1 = 1 × 6`
- **WHEN** pasa a la comprobación con `4` manzanas, predice cuántas quedarán al juntarlas y prueba una respuesta equivocada
- **THEN** puede corregir sin perder su avance ni volver al formulario, y al emparejar la escena con su operación la consigna distingue «¿cómo están repartidas?» de «¿cuántas hay?» sin marcar como falso el mismo resultado escrito con factores al revés

#### Scenario: Platos reconocibles incluso vacíos y experiencia móvil 360 × 740 sin scroll
- **GIVEN** un móvil vertical de `360 × 740` CSS px con puntero táctil y sonido apagado
- **WHEN** el jugador reparte las manzanas, junta en un plato, responde con error o acierto en predicción/emparejamiento, o cancela un arrastre (`pointercancel`)
- **THEN** los platos se reconocen visualmente como platos incluso vacíos (borde visible y centro diferenciado, con la manzana claramente sobre el plato sin confundirse con el borde, distinguiendo platos vacíos, platos con una manzana y el plato común)
- **AND** consigna, piezas, destinos, respuesta, mensajes de error y acción principal caben en el área visible sin scroll horizontal ni vertical
- **AND** el gesto táctil no desplaza la página, cancelar el arrastre no modifica el progreso y tocar o usar teclado son alternativas equivalentes al arrastre

#### Scenario: Persistencia local y compatibilidad trilingüe del tramo
- **GIVEN** un jugador que ha avanzado parcialmente dentro del tramo `6 × 1 = 1 × 6` o cambiado el idioma entre `es-419`, `pt-BR` y `en-US`
- **WHEN** recarga la página o sale con «Volver después» y retoma la aventura
- **THEN** recupera exactamente el paso, los platos completados y el estado de la comprobación sin reiniciar el tramo ni mostrar formularios heredados
