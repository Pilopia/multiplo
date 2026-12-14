# deterministic-activity-generation Specification

## Purpose

Define una generación local, versionada y reproducible que permita variar las actividades de Múltiplo sin perder cobertura pedagógica, validez matemática ni la posibilidad de reconstruir el plan de una sesión.

## Requirements

### Requirement: Genera planes reproducibles con una entrada explícita

El sistema SHALL aceptar una semilla string no vacía, una versión explícita del generador, una configuración y un snapshot del historial de entrada. Dos generaciones con entradas idénticas SHALL producir planes idénticos en actividades, opciones, orden y representación; la generación determinista no SHALL depender de `Math.random` ni de `Date.now`.

#### Scenario: Misma entrada produce el mismo plan
- **GIVEN** una semilla, versión, configuración e historial válidos
- **WHEN** se generan dos planes independientes
- **THEN** las actividades, opciones, orden y representación de ambos planes son idénticos

#### Scenario: La generación no usa fuentes temporales o globales
- **GIVEN** se genera un plan determinista con una semilla explícita
- **WHEN** el entorno cambia su reloj o su fuente global de aleatoriedad
- **THEN** el plan permanece determinado únicamente por la entrada declarada

### Requirement: Conserva identidad reproducible con una sesión nueva

Una sesión nueva SHALL obtener una semilla nueva no vacía y SHALL persistir la semilla y la versión del generador junto al plan y a cada actividad. Una relectura local del plan SHALL producir el mismo plan; la recuperación mediante checkpoint queda fuera de este Change y corresponde a #17.

#### Scenario: Persiste semilla y versión
- **GIVEN** se inicia una sesión nueva
- **WHEN** se genera su primer plan
- **THEN** la semilla y la versión quedan asociadas al plan y a cada actividad

#### Scenario: Relectura estable
- **GIVEN** un plan generado y persistido localmente
- **WHEN** se vuelve a leer sin cambiar semilla, versión, configuración ni historial
- **THEN** se obtiene el mismo plan sin regeneración variable

### Requirement: Varía planes sin perder cobertura ni prerrequisitos

Semillas distintas SHALL poder producir variación en familias, plantillas, mecánicas, recursos u opciones sin cambiar la semántica `a×b`, saltar prerrequisitos, habilitar tablas fuera de 1–10 ni alterar la separación entre preguntas actuales y repaso. La selección SHALL excluir actividades no habilitadas, no repetir una instancia exacta dentro de la ronda o plan existente y cubrir los grados y fases declarados por el catálogo cuando existan alternativas válidas. La no repetición entre ciclos queda fuera de este Change y corresponde a #53. En tablas 2–10 la ronda SHALL conservar tres actividades actuales y una de repaso cuando el catálogo lo permita; el repaso no SHALL contar para la cobertura requerida.

#### Scenario: Semillas distintas varían actividades válidas
- **GIVEN** un catálogo suficiente y dos semillas distintas
- **WHEN** se generan sus planes
- **THEN** existe variación entre los planes y todas sus actividades son válidas

#### Scenario: Conserva actuales y repaso
- **GIVEN** se genera una ronda de una tabla 2–10
- **WHEN** el plan selecciona sus actividades
- **THEN** contiene tres actividades actuales y una de repaso, y marca el repaso separado de la cobertura

#### Scenario: No repite una instancia dentro de la ronda
- **GIVEN** existen dos plantillas y varias instancias habilitadas
- **WHEN** se genera una ronda o plan con una semilla
- **THEN** no se repite la misma instancia exacta dentro de esa ronda o plan

### Requirement: Genera rondas sin duplicados cuando el catálogo lo permite

El generador SHALL respetar la tabla objetivo, evitar parejas dirigidas duplicadas dentro de una ronda cuando existan combinaciones suficientes y conservar la ponderación de operaciones falladas sin repetir indefinidamente una operación. En `encuentra operación` SHALL conservar el primer factor `a` y usar valores `b` distintos cuando el catálogo lo permita.

#### Scenario: Ronda suficiente sin parejas repetidas
- **GIVEN** existen suficientes parejas válidas para la tabla objetivo
- **WHEN** se genera una ronda
- **THEN** no se repite una pareja dirigida dentro de la ronda y se respeta la tabla objetivo

#### Scenario: Encuentra operación conserva orientación
- **GIVEN** se genera una pregunta de encuentra operación para la tabla `a`
- **WHEN** se crean sus tres opciones
- **THEN** todas conservan el primer factor `a`, sus valores `b` son distintos y exactamente una produce el total

### Requirement: Produce opciones con una única solución

Cada pregunta SHALL tener exactamente tres opciones distintas y exactamente una opción correcta, preservando la semántica `a×b`; ningún distractor SHALL ser ambiguo por conmutatividad ni producir el producto objetivo. Las actividades del catálogo SHALL aplicar la misma garantía de solución única o declarar exhaustivamente su dominio pequeño.

#### Scenario: Opciones válidas por pregunta
- **GIVEN** se valida cualquier pregunta generada del catálogo 1–10
- **WHEN** se inspeccionan sus opciones
- **THEN** hay tres opciones distintas, exactamente una correcta y la operación conserva `a×b`

#### Scenario: Actividad no ambigua
- **GIVEN** una plantilla candidata produce dos soluciones o distractores equivalentes
- **WHEN** el validador inspecciona la instancia
- **THEN** la instancia se descarta o regenera determinísticamente y no se presenta al jugador

### Requirement: Usa únicamente recursos locales y fallos no bloqueantes

La variación SHALL seleccionar únicamente recursos versionados disponibles localmente y SHALL conservar texto de respaldo, voz Fola y controles existentes. Un fallo de audio o almacenamiento no SHALL impedir jugar ni modificar la identidad determinista del plan.

#### Scenario: Fallback de audio o almacenamiento
- **GIVEN** falla un recurso de audio o la persistencia local
- **WHEN** se carga o juega un plan generado
- **THEN** permanecen texto, controles y navegación, y no se realiza una llamada a un servicio externo

### Requirement: Genera variantes de agrupación reproducibles y no resueltas

El generador local SHALL incluir en el payload de la actividad la variante de agrupación, el objetivo dirigido, el estado inicial y la solución esperada. Con la misma semilla, versión, configuración e historial SHALL producir la misma variante y payload; SHALL rechazar o regenerar determinísticamente una instancia cuya configuración inicial ya esté resuelta.

#### Scenario: Misma semilla conserva la variante y el estado
- **DADO** una semilla y configuración válidas para una actividad de agrupaciones
- **CUANDO** se genera el plan dos veces
- **ENTONCES** ambas actividades tienen la misma variante, objetivo, estado inicial y solución, y ninguna inicia resuelta

#### Scenario: Instancia inicial resuelta no se presenta
- **DADO** una semilla que produciría construir con 2,2,2, redistribuir ya igualado o completar sin huecos
- **CUANDO** el validador inspecciona la actividad
- **ENTONCES** la instancia se regenera de forma determinista o se descarta y nunca se muestra como reto ya resuelto

### Requirement: B07 genera objetivos y opciones reproducibles

La generación de ambas plantillas SHALL depender únicamente de semilla, versión, configuración e historial declarados. La misma entrada SHALL reproducir objetivo, orientación, grado, representación, orden y opciones; los factores SHALL permanecer entre 1 y 10.

#### Scenario: La misma semilla conserva una instancia B07
- **DADO** una semilla, versión y configuración válidas
- **CUANDO** se genera dos veces una instancia de `multiplicacion-template-2` o `multiplicacion-template-3`
- **ENTONCES** objetivo, representación, opciones y orden son idénticos

### Requirement: B07 rechaza alternativas ambiguas

El validador SHALL rechazar o regenerar determinísticamente cualquier instancia con cero o más de una respuesta válida. En `multiplicacion-template-2` no SHALL presentar dos operaciones que produzcan el mismo objetivo, incluidas las conmutadas cuando resulten equivalentes; en `multiplicacion-template-3` no SHALL presentar dos expresiones compatibles con el arreglo y su orientación indicada.

#### Scenario: Se elimina una operación conmutada válida
- **DADO** un objetivo para el que una operación y su conmutada producen el mismo resultado
- **CUANDO** se construyen las opciones de encontrar operación
- **ENTONCES** solo queda una candidata válida para el objetivo y la alternativa conmutada no se presenta como distractor

#### Scenario: Se rechaza un arreglo con dos expresiones válidas
- **DADO** un arreglo de grupos cuya orientación no permite distinguir dos expresiones
- **CUANDO** se valida la instancia de relacionar representación
- **ENTONCES** la instancia se descarta o regenera de forma determinista y no llega a la interfaz

### Requirement: Genera rangos de operandos específicos por grado

Para Agrupaciones, Sumas repetidas y Multiplicación, una generación nueva SHALL elegir el segundo factor dentro del objetivo y del grado declarado: 1–3 en exploración, 2–6 con apoyo y 4–10 en autónoma. La misma tabla y semilla por familia, versión y configuración SHALL producir el mismo grado, segundo factor, representación, ayudas y distractores; la generación SHALL conservar factores 1–10, solución única y no SHALL cambiar el objetivo para satisfacer un rango.

#### Scenario: Cada grado respeta su rango
- **DADO** la misma tabla y una semilla válida por cada familia
- **CUANDO** se generan actividades de exploración, apoyo y autónoma
- **ENTONCES** el segundo factor pertenece respectivamente a 1–3, 2–6 y 4–10, permanece dentro del objetivo y la solución es única

#### Scenario: La semilla reproduce los datos y ayudas
- **DADO** una familia, tabla, grado, semilla, versión y configuración concretos
- **CUANDO** se genera la actividad dos veces
- **ENTONCES** ambas actividades tienen el mismo segundo factor, representación, ayudas, distractores, objetivo y solución

#### Scenario: No se fuerza un rango incompatible
- **DADO** un objetivo cuyo dominio válido no permite elegir un segundo factor del rango solicitado
- **CUANDO** se intenta generar la actividad
- **ENTONCES** se rechaza o regenera determinísticamente la instancia sin cambiar el objetivo ni presentar una actividad ambigua

### Requirement: Conserva la respuesta única al distinguir los grados

La variación de grado SHALL cambiar únicamente representación, ayudas, distractores simples y operandos permitidos dentro del objetivo. Un error SHALL conservar la actividad y permitir reintentar; una pista o representación visible SHALL quedar registrada como ayuda y no SHALL transformarse en un acierto autónomo, estrella o desbloqueo.

#### Scenario: Un error no cambia el objetivo
- **DADO** una actividad visible de cualquiera de las tres familias y grados
- **CUANDO** el niño elige un distractor y vuelve a intentarlo
- **ENTONCES** se conserva el objetivo, la actividad sigue pendiente y no cambia el grado para acreditar el error como acierto

#### Scenario: Una ayuda no acredita autonomía
- **DADO** una actividad que termina correcta después de una pista voluntaria o representación incompleta
- **CUANDO** se registra el resultado
- **ENTONCES** se conserva la ayuda, el resultado no se cuenta como acierto autónomo y no modifica por sí solo estrellas, dominio o desbloqueos
