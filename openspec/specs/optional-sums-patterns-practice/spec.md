# optional-sums-patterns-practice Specification

## Purpose

Define optional, local minigames for Mundo 1 that let children practice repeated sums, interval counting, and regular arithmetic patterns with unique answers, clear explanations, and no effect on the evaluable round or progression.

## Requirements

### Requirement: Ofrece las seis familias autorizadas del catálogo

La aplicación SHALL conservar las seis familias autorizadas del catálogo infantil —Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación—, pero SHALL ofrecerlas al niño únicamente cuando sean seleccionadas como actividades del recorrido determinista de Aventura. SHALL no existir una entrada infantil directa al catálogo ni un menú infantil de prácticas independientes. Cada familia SHALL conservar sus objetivos, grados y mecánicas autorizados, y el área adulta SHALL mantener su acceso de administración al catálogo.

#### Scenario: Catálogo de actividades de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1
- **CUANDO** se presenta el catálogo de actividades mediante el área adulta o una actividad seleccionada por Aventura
- **ENTONCES** se conservan Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación con sus objetivos, grados y mecánicas, sin una quinta pregunta evaluable ni mundos futuros

#### Scenario: Catálogo de minijuegos de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1
- **CUANDO** se presenta el catálogo de actividades desde un contexto autorizado
- **ENTONCES** se conservan las seis familias con sus objetivos y dificultad, sin crear un menú infantil de modos independientes ni una quinta pregunta evaluable

#### Scenario: Catálogo de las seis familias de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1
- **CUANDO** se presenta una familia autorizada desde el área adulta o desde Aventura
- **ENTONCES** se conserva su objetivo y dificultad dentro del contrato del catálogo, sin ofrecer una ruta infantil directa al catálogo

#### Scenario: La práctica no sustituye la ronda
- **DADO** que el jugador está antes de iniciar o ha pausado una ronda clásica
- **CUANDO** entra en una actividad seleccionada por Aventura y sale de ella
- **ENTONCES** vuelve a una vista aprobada y la demostración, las cuatro preguntas y el estado de la ronda permanecen separados

#### Scenario: Aventura consume las familias del catálogo
- **DADO** un plan de Aventura que selecciona una familia autorizada
- **CUANDO** el niño alcanza esa actividad durante el recorrido
- **ENTONCES** se presenta la mecánica de la familia dentro de Aventura, sin abrir un modo infantil independiente

#### Scenario: No hay entrada infantil directa al catálogo
- **DADO** que el niño se encuentra en Inicio o en la navegación infantil
- **CUANDO** consulta las opciones disponibles
- **ENTONCES** no aparece un enlace infantil directo a las prácticas del catálogo, mientras el área adulta conserva su acceso autorizado

#### Scenario: Las familias mantienen su contrato
- **DADO** que Aventura selecciona cualquiera de las seis familias
- **CUANDO** genera la actividad con una semilla local
- **ENTONCES** conserva los objetivos, grados, mecánicas, respuestas únicas y límites del catálogo sin crear una quinta pregunta evaluable ni alterar la progresión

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

El sistema SHALL generar patrones aritmáticos de paso constante con una solución única y valores enteros entre 1 y 100. La familia SHALL ofrecer las variantes de reconocer la regla, continuar el patrón y completar un hueco interior. Reconocer SHALL presentar el patrón completo y exactamente tres reglas distintas, con una sola correcta; continuar SHALL dejar ausente el último término; completar SHALL dejar ausente un término interior y conservar su posición real. La generación SHALL rechazar datos insuficientes, paso cero, más de un hueco o cualquier instancia ambigua.

#### Scenario: Reconoce la regla sin revelar la respuesta
- **DADO** el patrón completo `2, 4, 6, 8`
- **CUANDO** el niño elige una regla entre tres alternativas distintas
- **ENTONCES** solo `+2` se acepta y la regla correcta no se revela antes de la elección

#### Scenario: Continúa el patrón sin cambiarlo ante un distractor
- **DADO** el patrón `2, 4, 6, □`
- **CUANDO** el niño propone `8` o un distractor
- **ENTONCES** `8` se acepta, el distractor se rechaza y los términos visibles no cambian

#### Scenario: Completa el hueco interior
- **DADO** el patrón `2, □, 6, 8`
- **CUANDO** el niño propone `4`
- **ENTONCES** `4` se acepta y la tarjeta conserva el hueco en su posición interior, distinta de la variante de continuar

#### Scenario: Completa el término siguiente
- **DADO** que se presenta el patrón `5, 10, 15, __`
- **CUANDO** el jugador elige `20`
- **ENTONCES** la actividad reconoce la respuesta y explica que cada término aumenta cinco

#### Scenario: Completa un hueco interno
- **DADO** que una semilla selecciona un hueco interno de un patrón regular
- **CUANDO** el patrón tiene al menos dos intervalos iguales que permiten deducir el paso
- **ENTONCES** se muestra un único término faltante entre 1 y 100 y la respuesta queda determinada sin ambigüedad

### Requirement: Mantiene límites y alternativas únicas con semilla inyectable

El generador SHALL aceptar una semilla local inyectable y producir resultados reproducibles. En la variante de reconocer la regla SHALL haber exactamente tres alternativas distintas y exactamente una respuesta correcta. En continuar y completar SHALL haber exactamente un término ausente y una solución única. Los términos, pasos, respuestas y alternativas numéricas SHALL ser enteros entre 1 y 100 cuando correspondan.

#### Scenario: Reproduce las tres variantes con semilla fija
- **DADO** que se solicita la misma variante con la misma semilla y configuración
- **CUANDO** se genera dos veces
- **ENTONCES** el tipo, términos, posición del hueco, solución y orden de alternativas son idénticos

#### Scenario: Reproduce una actividad con semilla fija
- **DADO** que se solicita una práctica con la misma semilla y configuración
- **CUANDO** se genera dos veces
- **ENTONCES** el tipo, los términos, el hueco si aplica, la solución y el orden de alternativas si existen son idénticos

#### Scenario: Valida catálogo y huecos
- **DADO** que se prueban múltiples semillas, huecos iniciales cuando sean válidos, huecos internos y finales, pasos uno y diez y valores próximos a cien
- **CUANDO** se inspeccionan las actividades generadas
- **ENTONCES** las plantillas de opción cumplen rango, una respuesta correcta y tres opciones distintas; las plantillas de hueco cumplen un único hueco; las demás mecánicas tienen solución única, feedback textual y regeneración determinista ante una semilla inválida

#### Scenario: Rechaza una instancia ambigua
- **DADO** una semilla o payload que produciría más de un hueco, un paso no constante o más de una regla válida
- **CUANDO** se valida la actividad
- **ENTONCES** se rechaza o regenera de forma determinista y no se presenta al niño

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

### Requirement: La longitud es el único parámetro de dificultad de Patrones

Las tres variantes SHALL usar exactamente 4 términos en exploración visual, 5 términos en resolución con apoyo y 6 términos en resolución autónoma. El grado SHALL NOT cambiar pistas, ayudas, alternativas ni el paso; esos apoyos pertenecen a cambios posteriores. Cada instancia SHALL conservar paso constante, valores entre 1 y 100 y una única solución.

#### Scenario: Genera longitudes reproducibles por grado
- **DADO** semillas fijas para reconocer, continuar y completar
- **CUANDO** se generan las variantes en exploración visual, resolución con apoyo y autónoma
- **ENTONCES** las longitudes son exactamente 4, 5 y 6 términos respectivamente, los valores están entre 1 y 100 y cada instancia tiene una única solución

#### Scenario: No altera el generador de series
- **DADO** una actividad de la familia Series/conteo generada por el contrato de #137
- **CUANDO** se solicita una actividad de Patrones en cualquier grado
- **ENTONCES** la generación de Series/conteo permanece sin cambios y solo Patrones aplica la longitud definida por este Change

### Requirement: Valida la acción visible de cada variante de Patrones

La tarjeta SHALL validar la selección o propuesta realizada por el niño desde sus controles visibles. No SHALL aceptar una respuesta preparada únicamente en el payload. Un error SHALL conservar la variante, los términos y la posición del hueco, mostrar feedback textual y no avanzar ni penalizar.

#### Scenario: Rechaza una regla o término incorrecto antes del acierto
- **DADO** una tarjeta de reconocer, continuar o completar con una respuesta incorrecta disponible
- **CUANDO** el niño elige o propone ese distractor
- **ENTONCES** se rechaza con feedback, la tarjeta conserva su estado y el niño puede corregirla sin castigo

#### Scenario: Acepta solo la acción correcta
- **DADO** una tarjeta con la regla o término correcto visible entre sus controles
- **CUANDO** el niño realiza esa acción
- **ENTONCES** se marca el acierto y se habilita un único avance sin convertir la actividad en evidencia de dominio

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

### Requirement: Memoria/asociación ofrece tres relaciones equivalentes

La actividad de Memoria/asociación SHALL generar tarjetas en pares para exactamente una de estas relaciones por instancia: grupo↔suma, suma↔producto u operación↔producto. Cada tarjeta SHALL mostrar una representación válida del mismo objetivo dirigido y no SHALL revelar visualmente su pareja antes de ser elegida.

#### Scenario: Grado inicial comienza sin parejas visibles
- **DADO** una partida nueva de grado inicial
- **CUANDO** se abre la actividad de Memoria/asociación
- **ENTONCES** aparecen cuatro tarjetas boca abajo que forman dos pares, ninguna pareja está asociada ni resuelta y no se muestra la solución en el frente de las tarjetas

#### Scenario: Las relaciones conservan la orientación matemática
- **DADO** una instancia dirigida `a×b`
- **CUANDO** se prepara una relación de grupo↔suma, suma↔producto u operación↔producto
- **ENTONCES** las dos tarjetas representan la misma equivalencia, conservan `a×b = a grupos de b` y usan factores entre 1 y 10

### Requirement: Los grados se distinguen por cantidad de pares

La selección de grado SHALL usar exactamente 2 pares para exploración visual, 3 pares para resolución con apoyo y 4 pares para resolución autónoma. La semilla y versión SHALL reproducir el mismo inventario, relación, orden inicial y posiciones para la misma entrada.

#### Scenario: Cantidad de pares por grado
- **DADO** una semilla válida y cada uno de los tres grados habilitados
- **CUANDO** se genera la actividad
- **ENTONCES** el grado de exploración contiene 2 pares, el grado con apoyo 3 y el grado autónomo 4, sin duplicar una tarjeta dentro de la partida

### Requirement: La resolución depende de las tarjetas reveladas

La actividad SHALL revelar una tarjeta al seleccionarla y SHALL confirmar un intento únicamente cuando hay dos tarjetas reveladas. Un par incompatible SHALL ocultarse y quedar disponible sin consumir ni resolver pares; un par compatible SHALL permanecer asociado y dejar de estar disponible. La actividad SHALL avanzar solo cuando todos los pares estén completos.

#### Scenario: Par incompatible vuelve a quedar disponible
- **DADO** que hay dos tarjetas incompatibles sin resolver
- **CUANDO** el niño revela la primera y luego la segunda
- **ENTONCES** se informa que no forman pareja, ambas vuelven a estar disponibles y la cantidad de pares completos no cambia

#### Scenario: Par compatible se conserva
- **DADO** que hay dos tarjetas compatibles sin resolver
- **CUANDO** el niño las revela y confirma el intento
- **ENTONCES** el sistema las deja asociadas, incrementa en uno los pares completos y no permite que esas tarjetas vuelvan a participar

### Requirement: La actividad es accesible y no penaliza memoria o velocidad

La actividad SHALL permitir revelar, confirmar y continuar mediante teclado, toque o clic con foco visible, nombres textuales y feedback equivalente. SHALL ofrecer texto aunque falle el audio y SHALL NOT usar tiempo, velocidad, color o memoria como error matemático ni modificar estrellas, dominio o desbloqueos.

#### Scenario: Completa un par con teclado
- **DADO** una tarjeta enfocada y otra tarjeta disponible
- **CUANDO** el niño navega con teclado, revela ambas y confirma el par
- **ENTONCES** las mismas transiciones y el mismo feedback se producen que con clic o toque, sin requerir arrastre ni llamada a una función interna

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
