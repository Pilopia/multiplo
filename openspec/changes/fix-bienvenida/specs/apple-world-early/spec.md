## ADDED Requirements

### Requirement: El niño decide cuándo comprobar

Para la enseñanza de 1 × 1 y 1 × 2, Mundo Manzana SHALL mostrar una sola consigna junto a la estrella, sin encabezados de Aventura/Calentamiento, mensajes genéricos ni contador de objetivo. Continuar SHALL evaluar las representaciones, sin bloquear cantidades incorrectas ni marcar aciertos antes de pulsarlo. Tras un error, conservar las manzanas colocadas. Volver después SHALL conservar la partida local con el mecanismo existente.

#### Scenario: Poner y retirar antes de evaluar

- **GIVEN** el plato está vacío y la estrella pide poner una manzana
- **WHEN** el niño usa manzana + dos veces
- **THEN** ve las dos manzanas sin indicador de acierto o de objetivo
- **AND** Continuar muestra un reintento sin borrar ninguna
- **AND** al retirar una y pulsar Continuar se resalta el plato y se muestran «Esto es un grupo de uno» y «1 × 1 = 1»

#### Scenario: Comparar dos formas de agrupar

- **GIVEN** se presentan dos áreas en la misma pantalla, una con dos canastas y otra con una
- **WHEN** el niño mueve manzanas por arrastre, toque o teclado
- **THEN** cada lado dispone de más de dos manzanas y permite sobrantes o faltantes
- **AND** Continuar solo acepta una manzana en cada canasta de la izquierda y dos en la canasta de la derecha
- **AND** tras acertar se muestran «2 × 1 = 2» y «1 × 2 = 2»

### Requirement: Pregunta limpia y opciones sin posición fija

La pantalla de pregunta SHALL mostrar una sola consigna con la estrella, el plato, la operación y las opciones, sin duplicar la consigna. Las cifras de los botones SHALL compartir tipografía, tamaño y peso con la operación. El orden SHALL mezclarse al iniciar un ejercicio nuevo y mantenerse en el mismo ejercicio aunque se redibuje, se corrija un error o se recargue una partida guardada.

#### Scenario: Responder sin pista posicional

- **WHEN** se abre la pregunta 1 × 1 después de completar la representación
- **THEN** el niño ve la operación sin resultado y las tres opciones
- **AND** las opciones no dependen de una posición fija del resultado
- **AND** un error no cambia el orden ni revela la respuesta

#### Scenario: Practicar las operaciones inversas sin duplicar la interfaz

- **GIVEN** se completó la comparación de 1 × 2 con la actividad existente
- **WHEN** el niño responde 1 × 2 y continúa
- **THEN** la misma pantalla de preguntas muestra 2 × 1 con dos canastas de una manzana y opciones nuevas
- **AND** 2 × 1 registra su propia respuesta sin acreditar otro factor de la tabla del 1
- **AND** el tablero reutilizado pide en dos turnos separados tres canastas de una y una canasta de tres, evaluando solo con Continuar
- **AND** el turno final conduce a la pregunta existente 1 × 3 con un plato y tres manzanas

### Requirement: Enseñar la agrupación antes de preguntar

Al acertar la comparación del 2, el juego SHALL explicar 2 × 1 y 1 × 2 en dos pantallas consecutivas, con su canasta, voz editorial correspondiente y operación visible. Solo después SHALL preguntar primero 1 × 2 y luego 2 × 1. Los dos turnos del 3 SHALL explicar 3 × 1 y 1 × 3 al acertar y antes de la práctica, conservando la representación correcta.

### Requirement: Retos breves entre factores

Después del último ejercicio de cada factor del 2 al 9, Mundo Manzana SHALL mostrar una serie distinta, con una sola consigna, un hueco y un teclado numérico en pantalla. Las primeras series SHALL ser «1, □, 3, 4» y «2, 4, □, 8». Continuar SHALL validar, conservar la entrada incorrecta para editarla y mostrar una de cinco celebraciones breves en rotación al acertar. El reto no cuenta como otra respuesta de multiplicación.

### Requirement: Variar posiciones y distractores

Al abrir una pregunta de producto en Mundo Manzana, el juego SHALL elegir dos distractores diferentes y mezclar las tres posiciones. Al reabrir la misma operación, SHALL cambiar la posición correcta y los distractores respecto a la última visita guardada o disponible. Un error, una ayuda o un redibujado dentro de la misma visita no SHALL reorganizar las opciones.

### Requirement: Cambiar de escena para enseñar el cuatro

El factor 4 SHALL reutilizar el tablero interactivo con dos turnos: cuatro manzanas para un cerdo, luego una manzana para cada uno de cuatro caballos. Cada turno admite cantidades incorrectas editables y solo se valida con Continuar. Tras acertar se explica la agrupación; al final se preguntan 1 × 4 y 4 × 1 por separado y se presenta la serie del cuatro.

### Requirement: Celebrar sobre el juego

Cada serie acertada SHALL activar uno de cinco efectos visuales alternados sobre toda la ventana: fuegos artificiales, globos, confeti, estrellas o flores. La superposición SHALL dejar pasar toques, desaparecer sola, no repetirse al recargar y respetar movimiento reducido. El mensaje de logro SHALL permanecer legible si no hay animación.
