# Spec Delta

## RENAMED Requirements

- FROM: `### Requirement: Ofrece únicamente los tres minijuegos autorizados`
- TO: `### Requirement: Ofrece las seis familias autorizadas del catálogo`

## MODIFIED Requirements

### Requirement: Mantiene límites y alternativas únicas con semilla inyectable

El generador SHALL aceptar una semilla local inyectable y producir resultados reproducibles. En las plantillas de selección de respuesta SHALL haber exactamente tres alternativas distintas y exactamente una respuesta correcta; en las plantillas de suma, conteo o patrón con hueco SHALL haber exactamente un hueco y una solución única. Las plantillas de ordenar, construir, conectar, revelar y alternar SHALL exigir una solución única, regeneración determinista cuando la semilla produzca una instancia inválida y feedback textual, sin estar obligadas a presentar tres alternativas ni un hueco. Los términos, respuestas y alternativas numéricas SHALL ser enteros entre 1 y 100 cuando correspondan.

#### Scenario: Reproduce una actividad con semilla fija
- **DADO** que se solicita una práctica con la misma semilla y configuración
- **CUANDO** se genera dos veces
- **ENTONCES** el tipo, los términos, el hueco si aplica, la solución y el orden de alternativas si existen son idénticos

#### Scenario: Valida catálogo y huecos
- **DADO** que se prueban múltiples semillas, huecos iniciales cuando sean válidos, huecos internos y finales, pasos uno y diez, valores próximos a cien y mecánicas de ordenar, construir, conectar, revelar o alternar
- **CUANDO** se inspeccionan las actividades generadas
- **ENTONCES** las plantillas de opción cumplen rango, una respuesta correcta y tres opciones distintas; las plantillas de hueco cumplen un único hueco; las demás mecánicas tienen solución única, feedback textual y regeneración determinista ante una semilla inválida

### Requirement: Ofrece las seis familias autorizadas del catálogo

La aplicación SHALL ofrecer desde Mundo 1 prácticas opcionales integradas en el catálogo para las seis familias habilitadas: Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación. Cada familia SHALL presentar sus objetivos, grados y mecánicas autorizados por el catálogo, sin sustituir la ronda clásica, habilitar mundos futuros ni anticipar la orquestación de #53.

#### Scenario: Catálogo de actividades de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1
- **CUANDO** se presenta el catálogo de actividades
- **ENTONCES** aparecen Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación con sus objetivos, grados y mecánicas, sin una quinta pregunta evaluable ni mundos futuros

#### Scenario: Catálogo de minijuegos de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1
- **CUANDO** se presenta el catálogo de actividades
- **ENTONCES** aparecen Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación, con sus objetivos y dificultad, sin una quinta pregunta evaluable

#### Scenario: Catálogo de las seis familias de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1
- **CUANDO** se presenta el catálogo de actividades
- **ENTONCES** aparecen Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación, con sus objetivos y dificultad, sin una quinta pregunta evaluable

#### Scenario: La práctica no sustituye la ronda
- **DADO** que el jugador está antes de iniciar o ha pausado una ronda clásica
- **CUANDO** entra y sale de una actividad opcional
- **ENTONCES** vuelve a una vista aprobada y la demostración, las cuatro preguntas y el estado de la ronda permanecen separados

### Requirement: Genera conteos por intervalos válidos

El sistema SHALL generar series/conteos ascendentes, descendentes o con huecos interiores y actividades de ordenar con paso entero ligado a tablas elegibles, inicio variable y solución única. No SHALL generar números negativos, pasos fuera de objetivos habilitados, datos ambiguos ni más de una solución.

#### Scenario: Completa una serie descendente sin negativos
- **DADO** que una semilla selecciona una serie descendente válida
- **CUANDO** se genera con un hueco interior
- **ENTONCES** el paso pertenece a una tabla elegible, todos los términos son no negativos y existe un único valor correcto

#### Scenario: Ordena una serie válida
- **DADO** que una plantilla selecciona elementos desordenados
- **CUANDO** el jugador los ordena mediante controles equivalentes
- **ENTONCES** la secuencia se valida por su paso y no por color, velocidad o sonido

#### Scenario: Completa un conteo final
- **DADO** que se presenta `10, 15, 20, __` con paso cinco
- **CUANDO** el jugador elige `25`
- **ENTONCES** la respuesta es correcta y la explicación identifica el incremento de cinco

#### Scenario: Prueba pasos extremos
- **DADO** que el generador recibe semillas que pueden producir pasos uno o diez
- **CUANDO** genera conteos válidos
- **ENTONCES** acepta ambos pasos cuando todos los términos caben entre 1 y 100 y descarta los que no tengan dos términos conocidos o una única solución

### Requirement: Conserva recursos, accesibilidad y degradación local

La práctica SHALL reutilizar los SVG y el motor de guía existentes, SHALL ofrecer texto visible equivalente a cada instrucción y explicación, y SHALL funcionar con toque, clic y teclado. Un fallo de Fola, efectos de audio o almacenamiento local no SHALL bloquear la actividad ni el juego invitado, y no SHALL requerir servicios externos, audio nuevo o backend.

#### Scenario: Fallback sin audio ni almacenamiento
- **DADO** que Fola no puede reproducirse y el almacenamiento local está bloqueado
- **CUANDO** el jugador abre, manipula, reintenta o abandona un minijuego
- **ENTONCES** los textos, alternativas, explicación y navegación siguen disponibles y la ronda clásica no se bloquea

#### Scenario: Responsive y controles equivalentes
- **DADO** que el minijuego se abre en móvil, tablet o computador
- **CUANDO** el jugador navega por teclado o usa toque/clic en las opciones
- **ENTONCES** los controles conservan foco visible, área táctil y legibilidad sin desbordamiento horizontal
