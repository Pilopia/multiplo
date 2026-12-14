# optional-sums-patterns-practice Specification

## Purpose

Define optional, local minigames for Mundo 1 that let children practice repeated sums, interval counting, and regular arithmetic patterns with unique answers, clear explanations, and no effect on the evaluable round or progression.

## Requirements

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
- **CUANDO** entra y sale de un minijuego opcional
- **ENTONCES** vuelve a una vista aprobada y la demostración, las cuatro preguntas y el estado de la ronda permanecen separados

### Requirement: Genera sumas repetidas con un hueco único

El sistema SHALL generar una suma de grupos iguales con exactamente un sumando faltante y una solución única. SHALL conservar la relación entre grupos, suma repetida y producto, y SHALL rechazar datos insuficientes o más de un hueco. La variante de completar SHALL validar el valor elegido por el jugador contra el sumando faltante y no SHALL aceptar un valor leído de un payload como sustituto de la acción del jugador.

#### Scenario: Completa una suma repetida
- **DADO** que la actividad muestra `4+4+__=12`
- **CUANDO** el jugador elige `4`
- **ENTONCES** la actividad reconoce la respuesta, explica que son tres grupos de cuatro y conserva el total doce

#### Scenario: Rechaza una suma ambigua
- **DADO** que una plantilla produciría dos sumandos faltantes o no tendría suficientes grupos conocidos
- **CUANDO** se intenta generar la actividad
- **ENTONCES** esa plantilla no se presenta y se regenera otra actividad válida

#### Scenario: La respuesta de completar proviene de la acción del niño
- **DADO** que se muestra `4 + □ + 4` para tres grupos de cuatro y existen las opciones `3` y `4`
- **CUANDO** el niño elige `3`
- **ENTONCES** la suma se rechaza y permanece pendiente; cuando el niño elige `4`, solo esa acción completa la suma

### Requirement: Construye una suma repetida con el número de términos dirigido

La variante de construcción SHALL permitir que el niño forme una suma repetida desde una representación inicial incompleta. SHALL aceptar únicamente cuando la cantidad de términos, cada sumando, los grupos dirigidos y el total sean coherentes; no SHALL considerar suficiente un total correcto ni un payload que describa una construcción no realizada.

#### Scenario: Construye tres términos iguales
- **DADO** que el objetivo es tres grupos de cuatro y la tarjeta comienza sin una suma resuelta
- **CUANDO** el niño construye `4 + 4 + 4` y comprueba
- **ENTONCES** la tarjeta muestra tres grupos de cuatro, conserva el total doce y acepta la construcción

#### Scenario: Rechaza una construcción alternativa
- **DADO** que el objetivo es tres grupos de cuatro
- **CUANDO** el niño construye `4 + 4` o `3 + 3 + 6` y comprueba
- **ENTONCES** la tarjeta rechaza la respuesta aunque el total sea seis o doce, explica la representación esperada y permite corregirla

### Requirement: Asocia una suma repetida con su producto

La variante de asociación SHALL presentar una suma repetida construida y opciones de producto. SHALL aceptar solo el producto que corresponde a los términos y grupos mostrados, validando la elección realizada por el niño y no un valor preparado en el payload.

#### Scenario: Asocia tres grupos de cuatro con doce
- **DADO** que la tarjeta muestra `4 + 4 + 4` y las opciones de producto incluyen `12`
- **CUANDO** el niño elige `12`
- **ENTONCES** la asociación se acepta y se explica la correspondencia entre suma repetida y producto

#### Scenario: Rechaza un producto incorrecto
- **DADO** que la tarjeta muestra `4 + 4 + 4` y también ofrece `8`
- **CUANDO** el niño elige `8`
- **ENTONCES** la asociación se rechaza, la tarjeta conserva la suma y permite elegir el producto correcto

### Requirement: Aventura distingue las tres variantes de sumas repetidas

La tarjeta de Aventura SHALL presentar las variantes completar, construir y asociar como mecánicas materialmente distintas. Cada variante SHALL conservar su representación específica, su respuesta esperada y un feedback que indique por qué una alternativa es incorrecta, sin convertir la actividad en una pregunta genérica reutilizada.

#### Scenario: Se muestran las variantes diferenciadas
- **DADO** un ciclo de Aventura que selecciona sumas repetidas
- **CUANDO** el niño entra desde la ruta normal
- **ENTONCES** puede reconocer si debe completar un término, construir varios términos o asociar la suma con su producto

#### Scenario: El feedback identifica la representación
- **DADO** que el niño responde incorrectamente en cualquiera de las tres variantes
- **CUANDO** la tarjeta comprueba la acción
- **ENTONCES** rechaza la alternativa, conserva la representación específica y ofrece una indicación textual accionable sin castigo

### Requirement: Genera patrones aritméticos con un hueco único

El sistema SHALL generar un patrón aritmético de paso positivo visible o deducible a partir de al menos dos intervalos iguales, con exactamente un hueco interno o final y una solución única. SHALL evitar patrones con datos insuficientes, paso cero, paso negativo o más de un término faltante.

#### Scenario: Completa el término siguiente
- **DADO** que se presenta el patrón `5, 10, 15, __`
- **CUANDO** el jugador elige `20`
- **ENTONCES** la actividad reconoce la respuesta y explica que cada término aumenta cinco

#### Scenario: Completa un hueco interno
- **DADO** que una semilla selecciona un hueco interno de un patrón regular
- **CUANDO** el patrón tiene al menos dos intervalos iguales que permiten deducir el paso
- **ENTONCES** se muestra un único término faltante entre 1 y 100 y la respuesta queda determinada sin ambigüedad

### Requirement: Mantiene límites y alternativas únicas con semilla inyectable

El generador SHALL aceptar una semilla local inyectable y producir resultados reproducibles. En las plantillas de selección de respuesta SHALL haber exactamente tres alternativas distintas y exactamente una respuesta correcta; en las plantillas de suma, conteo o patrón con hueco SHALL haber exactamente un hueco y una solución única. Las plantillas de ordenar, construir, conectar, revelar y alternar SHALL exigir una solución única, regeneración determinista cuando la semilla produzca una instancia inválida y feedback textual, sin estar obligadas a presentar tres alternativas ni un hueco. Los términos, respuestas y alternativas numéricas SHALL ser enteros entre 1 y 100 cuando correspondan.

#### Scenario: Reproduce una actividad con semilla fija
- **DADO** que se solicita una práctica con la misma semilla y configuración
- **CUANDO** se genera dos veces
- **ENTONCES** el tipo, los términos, el hueco si aplica, la solución y el orden de alternativas si existen son idénticos

#### Scenario: Valida catálogo y huecos
- **DADO** que se prueban múltiples semillas, huecos iniciales cuando sean válidos, huecos internos y finales, pasos uno y diez y valores próximos a cien
- **CUANDO** se inspeccionan las actividades generadas
- **ENTONCES** las plantillas de opción cumplen rango, una respuesta correcta y tres opciones distintas; las plantillas de hueco cumplen un único hueco; las demás mecánicas tienen solución única, feedback textual y regeneración determinista ante una semilla inválida

### Requirement: Genera conteos por intervalos válidos

El sistema SHALL generar series/conteos ascendentes, descendentes o con huecos interiores mediante plantillas diferenciadas. Cada instancia SHALL conservar en su resultado los términos completos, la solución, la posición real del único hueco y el paso entero con signo: positivo para ascendentes, negativo para descendentes y coherente con la dirección declarada. El inicio SHALL ajustarse para que todos los términos estén entre 1 y 100; no SHALL generar números negativos, pasos fuera de objetivos habilitados, datos ambiguos ni más de una solución. Las actividades de ordenar SHALL conservar su solución única y validar la secuencia por su paso firmado.

#### Scenario: Completa una serie descendente sin negativos
- **DADO** que una semilla selecciona una serie descendente válida
- **CUANDO** se genera con un hueco interior
- **ENTONCES** el paso pertenece a una tabla elegible, todos los términos son no negativos y existe un único valor correcto

#### Scenario: Ordena una serie válida
- **DADO** que una plantilla selecciona elementos desordenados
- **CUANDO** el jugador los ordena mediante controles equivalentes
- **ENTONCES** la secuencia se valida por su paso y no por color, velocidad o sonido

#### Scenario: Genera descendentes con dirección y solución consistentes
- **DADO** el template descendente y 100 semillas por cada grado
- **CUANDO** se generan instancias
- **ENTONCES** los términos completos decrecen por el paso firmado, tienen un único hueco, conservan su solución y el validador rechaza una dirección o solución incorrecta

#### Scenario: Conserva la plantilla y la posición del hueco
- **DADO** que se generan instancias de las plantillas ascendente y de hueco interior
- **CUANDO** se inspeccionan sus términos y metadatos
- **ENTONCES** la ascendente deja vacío el último término, la de hueco interior deja el vacío entre dos términos y cada una conserva la solución correspondiente

### Requirement: Diferencia materialmente los grados de las series

Los tres grados de las series SHALL producir dificultades distintas y observables: el grado guiado SHALL usar pasos fijos de 1–2 y ofrecer guía; el grado intermedio SHALL usar pasos de 2–5 y dejar una pista disponible; el grado avanzado SHALL usar pasos de 3–10 y comenzar sin pista. La selección de pasos SHALL respetar el signo de la dirección y el rango 1–100, sin modificar las plantillas de patrones.

#### Scenario: Cada grado aplica su dificultad autorizada
- **DADO** que se solicitan series ascendentes o descendentes en cada uno de los tres grados
- **CUANDO** se generan múltiples semillas válidas
- **ENTONCES** los pasos absolutos quedan respectivamente en 1–2, 2–5 y 3–10, y la guía, pista inicial o ausencia de pista corresponden al grado solicitado

#### Scenario: La dificultad no altera patrones
- **DADO** que el catálogo genera una actividad de la familia Patrones
- **CUANDO** se selecciona cualquiera de sus grados
- **ENTONCES** conserva la plantilla, reglas y comportamiento de patrones existentes, sin aplicar la clasificación de dificultad de las series

### Requirement: Muestra objetivo, dificultad y explicación sin presión

Cada actividad SHALL mostrar un objetivo comprensible, una dificultad configurable y una explicación visual o textual de la relación matemática. La actividad no SHALL usar cronómetro, penalizar por tiempo ni adaptar automáticamente la dificultad; la adaptación queda fuera de este cambio.

#### Scenario: Presenta una actividad guiada
- **DADO** que el jugador abre cualquier minijuego
- **CUANDO** se renderiza la actividad
- **ENTONCES** ve qué debe descubrir, la dificultad seleccionada y una explicación equivalente a grupos, incremento o patrón

#### Scenario: No hay castigo ni adaptación
- **DADO** que el jugador tarda o responde incorrectamente
- **CUANDO** permanece en la práctica
- **ENTONCES** no pierde progreso, no recibe sanción temporal y la dificultad no cambia automáticamente

### Requirement: Aísla reintentos y evidencia del progreso evaluable

La práctica SHALL permitir reintentar o salir después de una respuesta incorrecta sin perder la ronda ni el progreso. SHALL conservar el primer intento como evidencia local separada, no SHALL otorgar estrellas de ronda, registrar aciertos evaluables, modificar factores de dominio ni cambiar desbloqueos.

#### Scenario: Reintenta sin sanción
- **DADO** que el jugador responde incorrectamente una opción
- **CUANDO** elige reintentar y después responde correctamente
- **ENTONCES** puede continuar, la ronda y el progreso no cambian, y la evidencia conserva el primer intento incorrecto separado de la respuesta posterior

#### Scenario: Sale sin alterar desbloqueos
- **DADO** que el jugador abandona una práctica incompleta o completa
- **CUANDO** vuelve a Mundo 1 y consulta su progreso
- **ENTONCES** las estrellas, los factores de dominio y los desbloqueos son exactamente los que producían las rondas clásicas, y la práctica no añade estrellas ni desbloqueos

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

### Requirement: Mantiene intacta la ronda clásica

La incorporación de minijuegos SHALL conservar la ronda clásica con una demostración y exactamente cuatro preguntas evaluables, tres alternativas por pregunta, evaluación de primer intento, reglas de estrellas y desbloqueos existentes. Los generadores de minijuegos no SHALL sustituir ni cambiar las alternativas de la ronda clásica.

#### Scenario: Regresión de ronda con semilla fija
- **DADO** que existe una ronda clásica con un hueco y tres opciones generada con semilla fija
- **CUANDO** se evalúan sus opciones después de usar un minijuego
- **ENTONCES** solo una opción satisface los términos, la ronda conserva sus respuestas y su resultado, y el minijuego no modifica la evaluación

#### Scenario: Conserva las reglas de progresión
- **DADO** que el jugador completa una ronda clásica con sus cuatro preguntas evaluables
- **CUANDO** se calcula el resultado
- **ENTONCES** se mantienen tabla 1 con al menos 3/4, tablas 2–10 con dos de las últimas tres rondas calificadas, siete factores `b` distintos inicialmente correctos, repaso excluido, estrellas de 0 a 4, desbloqueos no regresivos y ninguna tabla 11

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
