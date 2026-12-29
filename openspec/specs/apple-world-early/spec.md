# apple-world-early Specification

## Purpose

TBD - created by archiving change fix-bienvenida. Update Purpose after archive.

## Requirements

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

### Requirement: Visibilidad de Continuar según el momento de aprendizaje

En los momentos de explicación (`explain`) y pregunta (`answer`) pendientes o con error, el control `Continuar` SHALL permanecer oculto (`hidden = true`) y deshabilitado (`disabled = true`) mientras no corresponda avanzar. En `build`, `series` y una vez resuelta la actividad o completada la explicación, `Continuar` SHALL mostrarse visible para evaluar o avanzar sin añadir botones competidores.

#### Scenario: Continuar oculto hasta resolver y visible para avanzar
- **GIVEN** una pregunta o explicación en estado pendiente o incorrecto
- **WHEN** el jugador aún no ha resuelto la actividad
- **THEN** `Continuar` permanece oculto y deshabilitado e impide avanzar de actividad
- **AND** al responder correctamente (o completar la explicación), `Continuar` se hace visible y habilitado para avanzar una sola vez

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

### Requirement: Repaso acumulado y cruce del río

Tras las dos preguntas de cada factor del 2 al 5, el juego SHALL ofrecer un repaso mezclado con 1×1 y ambas orientaciones de cada factor ya enseñado, sin duplicados. El repaso se conserva al salir y no altera la evidencia de los ejercicios de enseñanza. Después se valida la serie como antes.

El cinco reutiliza el tablero de agrupación con una catapulta lúdica: soltar en una bandeja o elegirla con toque o teclado anima un vuelo lateral sobre el río. Primero hay una bandeja para cinco manzanas; luego cinco bandejas para una cada una. El reparto se puede editar y solo se confirma con Continuar. Luego se explican y se preguntan 1×5 y 5×1. Al terminar una ronda intermedia, Continuar permite seguir desde el factor pendiente sin volver al mapa.

Desde el factor 5, las series SHALL practicar tanto sumar como restar el factor, con valores hasta 100. La dirección se conserva durante intentos y recuperación. Ejemplo: 100, 95, □, 85, 80.

### Requirement: Mundo Manzana completo hasta 1 × 10
El mundo SHALL conservar el arranque en 1 × 1 y las actividades ya aprobadas. La secuencia ofrece el río en 5, el árbol en 6, la búsqueda del cuervo en 7, el molino en 8, el carro en 9 y la fiesta del huerto en 10. El ejercicio de seis platos de #272 se conserva. La estrella explica la agrupación antes de la pregunta, sin audios que pidan unir representaciones inexistentes.

#### Scenario: Recorrido completo y repaso
- **WHEN** el jugador supera los escenarios en orden
- **THEN** puede pasar a la siguiente ronda sin volver al mapa y, antes del cierre, responde una vez cada operación de 1 × 1 a 1 × 10, mezcladas y con apoyo visual solo después de un error.

#### Scenario: Patrones a partir del cinco
- **WHEN** llega a una serie del cinco al diez
- **THEN** practica saltos constantes ascendentes o descendentes del tamaño del factor, sin salir de 0–100, y la celebración aparece después de acertar.

#### Scenario: Cruzar el río con una catapulta y personas que reciben
- **WHEN** el jugador arrastra una manzana a la catapulta (o la selecciona y toca el área de carga), elige quién la recibe y toca Lanzar
- **THEN** la manzana cruza el río en arco hasta la canasta de esa persona; cargar o elegir no añade manzanas a la canasta.
- **WHEN** el jugador envía de más o de menos, incluso a la misma persona repetidamente
- **THEN** el juego permite ajustar el reparto y no lo evalúa hasta Continuar. Un reparto incorrecto conserva las manzanas y permite recuperarlas para redistribuirlas.
- **THEN** en las explicaciones y preguntas se ven completas las personas y sus canastas, también a 320 px de ancho.

#### Scenario: Permanecer dentro de Mundo Manzana
- **WHEN** el jugador termina una acción, una pregunta o una serie y toca Continuar
- **THEN** avanza dentro del mismo mundo aunque termine el tramo interno de actividades; el cierre final solo aparece tras el repaso del diez.
- **WHEN** el navegador reasigna un clic de compatibilidad al enlace Volver después tras redibujar
- **THEN** dicho clic no abre el mapa sin una pulsación que empezara en ese enlace; el teclado sigue pudiendo activar la salida.

#### Scenario: Tocar el árbol para recoger seis manzanas
- **WHEN** el jugador toca el árbol, no una fruta individual
- **THEN** cae una manzana dentro de la canasta; puede sacar una si recoge de más.
- **WHEN** toca Continuar con seis manzanas
- **THEN** la estrella explica una canasta con seis manzanas y muestra 1 × 6 = 6; el puente de los seis platos sigue disponible.

#### Scenario: Ver el molino, el camino del canal y el saco
- **WHEN** el jugador cambia la compuerta entre «De largo» y «Al saco» y suelta una manzana
- **THEN** puede ver qué camino toma la fruta y las que se desvían se dibujan dentro del saco.
- **WHEN** manda más o menos de ocho al saco
- **THEN** puede deshacer el último envío y solo Continuar comprueba la cantidad.
