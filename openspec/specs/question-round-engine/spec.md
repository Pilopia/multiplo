# question-round-engine Specification

## Purpose
Define el motor de preguntas que convierte una ronda del MVP en cuatro actividades evaluables, con alternativas matemáticamente correctas, pistas, reintentos y evaluación pedagógica del primer intento.

## Requirements

### Requirement: La ronda presenta cuatro preguntas evaluables en el orden del MVP

Después de Aprende, el motor SHALL presentar exactamente cuatro preguntas evaluables. En tabla 1 las cuatro pertenecerán a la tabla actual; en tablas 2–10 exactamente tres pertenecerán a la tabla actual y una será repaso de una tabla anterior disponible. SHALL mezclar orden, modalidad y posición de alternativas sin rotular el repaso como examen, y no SHALL repetir una pareja dirigida dentro de la ronda si existe otra válida. La selección SHALL registrar los factores `b` de las preguntas actuales acertadas inicialmente para que la progresión pueda mostrar y completar el dominio acumulado. El plan SHALL conservar la semilla y versión del generador asociadas a sus actividades. Tras confirmar un acierto, el motor SHALL mostrar feedback textual inmediato, activar una celebración visual breve y ofrecer `Continuar` sin exigir esperar una animación o una narración. Al cerrar la cuarta pregunta, SHALL entregar los aciertos de primer intento y el resultado de repaso por separado.

#### Scenario: Ronda de tabla 7 con repaso
- **GIVEN** la tabla 7 y tablas anteriores están disponibles
- **WHEN** se completa una ronda
- **THEN** hay una demostración y cuatro preguntas, tres de tabla 7 y una de una tabla anterior, en orden y modalidades mezclados

#### Scenario: Tabla 1 sin repaso inexistente
- **GIVEN** solo está disponible la tabla 1
- **WHEN** se genera una ronda
- **THEN** sus cuatro preguntas pertenecen a la tabla 1 y no se selecciona una tabla anterior

#### Scenario: Ejecuta las preguntas evaluables de una ronda
- **GIVEN** una ronda tiene una demostración no evaluable y cuatro preguntas evaluables
- **WHEN** el niño continúa desde Aprende y responde las preguntas
- **THEN** el motor ofrece las cuatro preguntas con tres alternativas, pistas disponibles y feedback pedagógico, sin añadir una quinta pregunta evaluable

#### Scenario: Celebra un acierto sin bloquear
- **GIVEN** el niño responde correctamente una pregunta evaluable
- **WHEN** el motor confirma la respuesta
- **THEN** muestra feedback textual inmediato, anima brevemente la estrella y permite pulsar Continuar sin esperar audio o animación

#### Scenario: Presenta las modalidades en el orden obligatorio
- **GIVEN** comienza la secuencia evaluable de una ronda
- **WHEN** se presentan las preguntas 2, 3, 4 y 5
- **THEN** la 2 y la 3 muestran grupos para elegir el total, la 4 muestra `a×b` sin objetos por defecto con Pista, y la 5 muestra tres multiplicaciones para elegir la que da el total

#### Scenario: Cierra la ronda antes de cambiar de nivel
- **GIVEN** el niño termina una pregunta o alcanza el final de la ronda
- **WHEN** el motor procesa la respuesta correcta y la navegación siguiente
- **THEN** permanece en la pregunta siguiente o en el cierre de ronda y nunca pasa automáticamente al nivel posterior sin cerrar la ronda

#### Scenario: Entrega el resultado inicial al cerrar
- **GIVEN** se completa la cuarta pregunta de una ronda
- **WHEN** el motor cierra la ronda
- **THEN** entrega una sola vez el resumen de 0 a 4 aciertos del primer intento y la progresión puede usarlo para evaluar el umbral de desbloqueo

#### Scenario: Entrega el resultado de repaso por separado
- **GIVEN** se completaron las cuatro preguntas
- **WHEN** se cierra la ronda
- **THEN** entrega los aciertos de primer intento y el resultado de repaso por separado

#### Scenario: Entrega factores de dominio sin contar repaso
- **GIVEN** una ronda contiene preguntas actuales y una pregunta de repaso
- **WHEN** el niño responde las preguntas
- **THEN** solo los factores `b` de preguntas actuales acertadas inicialmente se entregan al progreso y un factor repetido no aumenta el conjunto de factores distintos

#### Scenario: Celebra un acierto sin bloquear
- **GIVEN** el niño responde correctamente una pregunta evaluable
- **WHEN** el motor confirma la respuesta
- **THEN** muestra una felicitación breve y permite continuar a la siguiente pregunta sin exigir esperar una animación o audio

### Requirement: Genera factores y alternativas válidas

El catálogo SHALL contener las 100 parejas `a×b` para `a=1..10` y `b=1..10`. Cada alternativa SHALL ser distinta, exactamente una SHALL ser correcta y los distractores no SHALL producir el producto objetivo, incluso por conmutatividad. Las tres modalidades evaluables SHALL seguir siendo contar grupos visuales, resolver multiplicación con pista visual y escoger la operación que corresponde a un resultado. Los niveles y factores SHALL resolverse mediante los IDs y metadatos del catálogo habilitado, no mediante textos visuales.

#### Scenario: Cobertura matemática total
- **GIVEN** el catálogo de tablas 1 a 10
- **WHEN** se generan todas las operaciones dirigidas
- **THEN** existen exactamente 100 pares válidos y cada uno tiene producto `a*b`

#### Scenario: No hay distractor ambiguo
- **GIVEN** una pregunta de cualquier modalidad
- **WHEN** se presentan tres alternativas
- **THEN** son distintas y solo una corresponde al producto objetivo; `2×3` no puede ser distractor de `3×2` cuando ambos dan el objetivo

#### Scenario: Mantiene los factores permitidos
- **GIVEN** se genera una pregunta para cualquiera de las tablas 1–10 de Mundo 1
- **WHEN** el motor prepara sus factores
- **THEN** `a` coincide con la tabla del nivel catalogado y `b` está entre 1 y 10 inclusive

#### Scenario: Genera alternativas únicas y válidas
- **GIVEN** se muestra una pregunta evaluable
- **WHEN** se presentan sus alternativas
- **THEN** hay exactamente tres respuestas distintas, una coincide con el resultado correcto y dos son distractores matemáticamente válidos

#### Scenario: Presenta productos numéricos distintos en la modalidad 4
- **GIVEN** la pregunta 4 solicita resolver `a×b` y su resultado es `p`
- **WHEN** se generan sus tres alternativas
- **THEN** se presentan exactamente tres números, uno igual a `p` y dos productos numéricos válidos diferentes entre sí y de `p`, sin mostrar operaciones como alternativas

#### Scenario: Mantiene un único producto correcto en la modalidad 5
- **GIVEN** la pregunta 5 solicita encontrar la multiplicación que produce un total objetivo `p`
- **WHEN** se generan sus tres operaciones candidatas
- **THEN** las tres comparten el primer factor `a` del nivel, sus segundos factores `b` son distintos y exactamente una produce `p`

### Requirement: Varía operaciones sin romper las prioridades del aprendizaje

La progresión SHALL exponer para la tabla objetivo `coveredFactors` y `pendingFactors`, y `startNewRound` SHALL pasar ambos valores a `createQuestionRound`. La selección SHALL aceptar ese contrato, evitar secuencias fijas, favorecer primero factores `b` pendientes y después reutilizar la priorización limitada de `multiplo_failed_operations`, sin repetir parejas dentro de la ronda cuando existan alternativas. Para una tabla con suficientes factores disponibles, el motor SHALL producir una selección que avance la cobertura de factores distintos requerida por dominio antes de repetir factores no prioritarios. Una operación fallada podrá reaparecer, pero la estrategia no SHALL depender de repeticiones aleatorias indefinidas ni convertirse en un sistema adaptativo complejo.

#### Scenario: Cobertura variada
- **GIVEN** existen varias operaciones de la tabla
- **WHEN** se generan rondas sucesivas
- **THEN** el orden no es secuencial fijo y se evita repetir `a,b` dentro de una ronda

#### Scenario: Evita repetir operaciones cuando es posible
- **GIVEN** existen varias operaciones válidas para completar las preguntas de una ronda
- **WHEN** el motor selecciona sus operaciones
- **THEN** no repite una operación ya seleccionada mientras quede otra combinación válida

#### Scenario: Varía una repetición inevitable
- **GIVEN** el conjunto de operaciones disponible obliga a repetir un producto o una combinación
- **WHEN** el motor selecciona la repetición
- **THEN** varía la orientación u operación concreta cuando sea posible y no presenta dos veces seguidas la misma combinación `a×b` si existe alternativa válida

#### Scenario: Prioriza operaciones falladas en otra ronda
- **GIVEN** una operación fue fallada en el primer intento de una ronda anterior y existe progreso local de esa ronda
- **WHEN** se genera una ronda futura del mismo nivel
- **THEN** esa operación recibe prioridad frente a operaciones no falladas, sin salir de tablas 1–10 ni de factores 1–10

#### Scenario: Permite completar el conjunto de factores
- **GIVEN** faltan factores `b` distintos para cumplir el requisito de dominio
- **WHEN** progresión pasa `pendingFactors` a `startNewRound` y este lo entrega a `createQuestionRound` en rondas sucesivas
- **THEN** la selección ofrece los factores pendientes de forma alcanzable, cubre siete factores distintos en la evidencia de primer intento cuando se responden correctamente y no exige que el mismo factor se repita indefinidamente

#### Scenario: La selección consume el contrato de cobertura
- **GIVEN** progresión informa `coveredFactors=[1,2,3]` y `pendingFactors=[4,5,6,7]` para la tabla actual
- **WHEN** `startNewRound` crea una ronda
- **THEN** `createQuestionRound` recibe esa evidencia y prioriza factores de `pendingFactors` en las preguntas actuales, dejando el repaso fuera de la cobertura de la tabla

### Requirement: Evalúa solo el primer intento y permite reintentos sin sanción

El motor SHALL registrar de forma inmutable el acierto del primer intento de cada pregunta. Los reintentos SHALL permitir terminar sin sanción, pero no modificar estrellas ni el resultado inicial. La progresión SHALL recibir por separado los aciertos de la tabla actual, sus factores `b` distintos y los de repaso.

#### Scenario: Error de repaso
- **GIVEN** falla la pregunta de repaso
- **WHEN** finaliza la ronda
- **THEN** conserva la operación para futuros repasos y ese fallo no reduce el dominio ni el desbloqueo de la tabla actual

#### Scenario: Registra el primer acierto
- **GIVEN** una pregunta evaluable aún no respondida
- **WHEN** el niño selecciona la respuesta correcta por primera vez
- **THEN** la pregunta queda registrada como acertada al primer intento y el acierto inicial puede contribuir al resultado de la ronda

#### Scenario: Conserva el fallo inicial aunque luego acierte
- **GIVEN** el niño falla la primera respuesta de una pregunta
- **WHEN** obtiene la respuesta correcta en un reintento
- **THEN** avanza, pero la pregunta permanece registrada como no acertada al primer intento y el resumen inmutable de la ronda no incrementa sus aciertos iniciales por ese acierto tardío

#### Scenario: Reintenta con pista sin límite ni sanción
- **GIVEN** la pregunta es `2×4` y el primer intento fue incorrecto
- **WHEN** el niño pide Pista, selecciona `8` y continúa intentando
- **THEN** la pista muestra dos grupos de cuatro objetos, la respuesta `8` permite avanzar, no se resta progreso ni se limita el número de intentos, y el fallo inicial se conserva

### Requirement: Las pistas visuales conservan la operación y la modalidad 5 evalúa por producto

La pista SHALL mostrar exactamente `a` grupos de `b` objetos de la operación activa, sin mutar operación, alternativas ni resultado. Todo texto derivado de la cantidad de grupos SHALL concordar gramaticalmente: para `a=1` SHALL usar «Un grupo de …» y para `a>1` SHALL usar la forma plural correspondiente. El complemento SHALL usar «una manzana» cuando `b=1` y «N manzanas» cuando `b>1`. La modalidad de operación por resultado SHALL evaluar por producto, nunca por posición visual.

#### Scenario: Pista singular con varias manzanas
- **GIVEN** se presenta una pregunta o explicación de `1×8`
- **WHEN** el niño pulsa Pista
- **THEN** ve un grupo de ocho objetos y el texto dice «Un grupo de ocho manzanas», sin «uno grupos»

#### Scenario: Pista singular con una manzana
- **GIVEN** se presenta una pregunta o explicación de `1×1`
- **WHEN** el niño pulsa Pista
- **THEN** ve un grupo de una manzana y el texto dice «Un grupo de una manzana»

#### Scenario: Pista plural
- **GIVEN** se presenta una pregunta o explicación con `a>1`, por ejemplo `2×8`
- **WHEN** el niño pulsa Pista
- **THEN** ve dos grupos de ocho objetos y el texto usa «Dos grupos de ocho manzanas» o la forma plural correspondiente

#### Scenario: Pista conserva la operación activa
- **GIVEN** se presenta `10×10` o una pregunta de multiplicación sin dibujo
- **WHEN** el niño pulsa Pista
- **THEN** se representan `a` grupos de `b` objetos, la expresión `a×b`, el total y las alternativas permanecen sin cambios y la concordancia no altera la evaluación

#### Scenario: Pista válida en la modalidad por resultado
- **GIVEN** se presenta una pregunta con total objetivo y tres operaciones candidatas
- **WHEN** el niño pulsa Pista
- **THEN** se muestran los grupos y el texto de la operación objetivo con concordancia correcta, las tres operaciones permanecen sin cambios y la pista no afirma que una distractora sea correcta

#### Scenario: Pista de 10 por 10
- **GIVEN** se presenta `10×10`
- **WHEN** el niño pulsa Pista
- **THEN** ve agrupaciones ordenadas de diez grupos de diez, con el mismo producto y sin desborde horizontal

#### Scenario: Muestra grupos como pista para una respuesta sin objetos
- **GIVEN** se presenta una pregunta de multiplicación sin dibujo
- **WHEN** el niño pulsa Pista
- **THEN** se representan `a` grupos de `b` objetos y la expresión `a×b` permanece sin cambios

#### Scenario: Muestra una pista válida en la pregunta 5
- **GIVEN** se presenta la pregunta 5 con una operación objetivo `a×b`, un total y tres operaciones candidatas
- **WHEN** el niño pulsa Pista
- **THEN** se muestran `a` grupos de `b` objetos de la operación objetivo, el total y las tres operaciones permanecen sin cambios y la pista no afirma que una operación distractora sea correcta

#### Scenario: Evalúa la operación que produce el resultado
- **GIVEN** existe un total objetivo y tres operaciones candidatas
- **WHEN** el niño selecciona una candidata
- **THEN** el motor la marca correcta únicamente si su producto corresponde al total objetivo, no por su orden visual ni por su posición

### Requirement: Usa feedback y multimedia aprobados sin bloquear la experiencia

El motor SHALL mostrar instrucciones y feedback breves en español, usará `pensando.svg` para pistas o reflexión, `celebrando.svg` para aciertos y cierre, `manzana.svg` para grupos visuales, `intento.wav` para fallos y `acierto.wav` para aciertos. Los aciertos ordinarios SHALL recibir feedback textual inmediato y una animación visual breve, sin depender del color ni de una felicitación hablada repetida. La voz y los efectos SHALL ser opcionales y no SHALL impedir continuar si faltan, fallan o están silenciados.

#### Scenario: Vincula los recursos del motor
- **GIVEN** se presenta una pregunta, una pista, un fallo o un acierto
- **WHEN** el motor actualiza la experiencia
- **THEN** consume los SVG/WAV versionados asociados sin depender de recursos externos y conserva el texto equivalente visible

#### Scenario: Continúa cuando multimedia no está disponible
- **GIVEN** la síntesis o un archivo WAV no existe, falla o está silenciado
- **WHEN** ocurre un fallo o acierto durante la pregunta
- **THEN** el feedback textual, las alternativas, la pista y la navegación siguen funcionando sin bloqueo

#### Scenario: Observa solicitudes y continuidad rápida
- **GIVEN** se ejecuta una ronda con varios aciertos y el jugador continúa rápidamente
- **WHEN** una prueba de navegador observa las solicitudes de audio y la navegación
- **THEN** verifica el número y orden de los efectos y no quedan narraciones solapadas ni una espera artificial antes de Continuar

### Requirement: Cada alternativa evaluable es un único control de respuesta

La vista Juego SHALL presentar cada una de las tres alternativas de cada pregunta evaluable como un único botón semántico de respuesta. Una alternativa SHALL conservar su texto visible, su `aria-label` comprensible para números u operaciones, y su activación por toque, clic, Tab, Enter y Espacio. No SHALL contener un control interactivo secundario, un altavoz individual ni una acción de audio.

#### Scenario: Alternativas sin interacción anidada
- **GIVEN** se renderiza una pregunta de cualquiera de las cuatro modalidades evaluables
- **WHEN** el niño observa las tres alternativas
- **THEN** cada alternativa es un único `.btn-option`, no existe `.btn-option-listen` y no hay descendientes con `role=button`, `tabindex` interactivo o listeners de audio individual

#### Scenario: Selección única desde cualquier zona
- **GIVEN** una pregunta tiene exactamente tres alternativas y cada botón representa una respuesta
- **WHEN** el niño toca o hace clic en el borde o texto de una alternativa
- **THEN** se procesa una sola selección de esa alternativa mediante el flujo de respuesta, sin acción secundaria ni doble contabilización

#### Scenario: Operaciones y etiquetas accesibles
- **GIVEN** la modalidad muestra tres operaciones como `3 × 4`
- **WHEN** se renderizan los botones
- **THEN** el texto visible y el `aria-label` identifican la operación de forma comprensible, las tres opciones son seleccionables y ninguna contiene controles interactivos secundarios

#### Scenario: Reintento conserva la evaluación
- **GIVEN** el niño falla una alternativa y la pregunta permanece sin resolver
- **WHEN** selecciona otra alternativa correcta después de pedir una pista o reintentarlo
- **THEN** la pregunta avanza sin sanción, el primer intento conserva su resultado y la eliminación del control anidado no cambia estrellas, progresión ni puntuación

### Requirement: Excluye la práctica manipulable del motor evaluable

El motor SHALL tratar la práctica de agrupaciones como actividad opcional no evaluable. Su entrada y salida SHALL conservar intacta la secuencia de una demostración y exactamente cuatro preguntas, y ningún resultado de construcción SHALL entrar en aciertos iniciales, repaso, factores de dominio o estrellas.

#### Scenario: La práctica no añade preguntas
- **GIVEN** una ronda tiene su demostración y cuatro preguntas evaluables
- **WHEN** el jugador abre, completa o abandona la práctica opcional
- **THEN** la ronda continúa con las mismas cuatro preguntas y no aparece una quinta pregunta ni un acierto adicional

#### Scenario: El resultado de práctica no contamina dominio
- **GIVEN** el jugador resuelve correctamente una construcción con factores pendientes
- **WHEN** se cierra la práctica y se genera o cierra una ronda
- **THEN** los factores cubiertos, el resultado de repaso y el umbral de la ronda dependen solo de respuestas evaluables de primer intento

### Requirement: Las pistas de una pregunta clásica progresan sin alterar la evaluación
El motor SHALL mantener por pregunta un nivel de pista monotónico entre 0 y 3. La primera solicitud SHALL mostrar grupos de `b` sin escribir el producto; la segunda SHALL mostrar el conteo acumulado hasta `(a-1)×b` y un hueco final; la tercera SHALL mostrar la explicación completa solo después de una solicitud adicional o un intento fallido de refuerzo. Las solicitudes repetidas SHALL quedar limitadas a nivel 3 y SHALL conservar el enunciado y las tres opciones.

#### Scenario: Primera pista sin respuesta final
- **GIVEN** un ejercicio clásico sin resolver con factores `a` y `b`
- **WHEN** el jugador solicita la primera pista
- **THEN** se muestran `a` grupos de `b` y no se escribe el producto final; si los grupos ya estaban visibles, la agrupación se resalta como nivel 1

#### Scenario: Segunda pista incompleta
- **GIVEN** un ejercicio clásico sin resolver en nivel de pista 1
- **WHEN** el jugador solicita otra pista
- **THEN** se muestra una secuencia acumulada consistente hasta `(a-1)×b` con un hueco final, y para `a=1` se muestra un grupo dejando el total por completar

#### Scenario: Explicación completa requiere acción adicional
- **GIVEN** un ejercicio en nivel de pista 2
- **WHEN** el jugador solicita una nueva pista o realiza un intento fallido de refuerzo
- **THEN** se muestra la explicación completa y la primera equivocación por sí sola no la muestra automáticamente

#### Scenario: Orientación dirigida de 5 por 6
- **GIVEN** el ejercicio `5×6`
- **WHEN** se muestran sus pistas
- **THEN** la orientación principal usa cinco grupos de seis y el conteo `6, 12, 18, 24, 30`, mientras cualquier alternativa usa explícitamente seis grupos de cinco y `5, 10, 15, 20, 25, 30` sin confundirlas

#### Scenario: Nivel monotónico y cambio de pregunta
- **GIVEN** una pregunta con nivel entre 0 y 3
- **WHEN** el jugador pulsa varias veces, repite la voz, responde o cambia de pregunta
- **THEN** el nivel solo avanza hasta 3, repetir la voz no lo incrementa y se reinicia únicamente al cambiar de pregunta

### Requirement: La ayuda conserva el primer intento y las invariantes de la ronda
El motor SHALL conservar `firstAttemptCorrect`, el acierto inicial, las estrellas, la regla de dominio y los desbloqueos independientemente del uso de pistas o de la corrección posterior de una respuesta. Un acierto posterior SHALL poder identificarse como acierto con ayuda sin convertirse en acierto inicial.

#### Scenario: Error inicial conservado
- **GIVEN** el jugador responde incorrectamente antes de pedir una pista
- **WHEN** resuelve correctamente después
- **THEN** el primer intento permanece incorrecto y la respuesta posterior no suma como acierto inicial

#### Scenario: Acierto inicial no mutado por ayuda posterior
- **GIVEN** una respuesta correcta en el primer intento
- **WHEN** el jugador solicita o repite una pista después
- **THEN** el acierto inicial, las estrellas y el dominio permanecen sin cambios

#### Scenario: Límites de factores
- **GIVEN** los ejercicios `1×1` o `10×10`
- **WHEN** se solicita cada nivel de pista
- **THEN** las representaciones son matemáticamente válidas, no revelan antes de tiempo el total y nunca alteran las alternativas ni el resultado de la ronda

### Requirement: Separa evidencia inicial, reintentos y refuerzo
El motor SHALL fijar el resultado de `firstAttemptCorrect` en la primera respuesta de cada pregunta y SHALL mantenerlo separado de intentos posteriores, pistas y ejercicios de refuerzo. Solo las cuatro preguntas evaluables existentes SHALL alimentar estrellas, dominio, desbloqueos y el resumen de ronda.

#### Scenario: Falla y acierta después
- **GIVEN** una pregunta evaluable recibe una respuesta incorrecta y luego una correcta
- **WHEN** se cierra la pregunta
- **THEN** `firstAttemptCorrect` permanece `false`, el niño puede continuar y el resumen inicial no aumenta por el acierto tardío

#### Scenario: Refuerzo no evaluable
- **GIVEN** el motor inicia un ejercicio equivalente de refuerzo
- **WHEN** se registra su resultado
- **THEN** no añade una pregunta evaluable, no modifica estrellas, dominio, desbloqueos ni factores de cobertura

### Requirement: Conserva la estructura y reglas de evaluación de la ronda
La integración del feedback SHALL conservar una demostración y exactamente cuatro preguntas evaluables con tres opciones cada una, reintentos sin límite, repaso excluido del dominio, tabla 1 con umbral `>=3/4`, tablas 2–10 con dos de las últimas tres rondas calificadas y siete factores `b` inicialmente correctos, estrellas entre 0 y 4, desbloqueos no regresivos y ninguna tabla 11.

#### Scenario: Ronda sin pregunta adicional
- **GIVEN** se ofrece apoyo y refuerzo durante una ronda
- **WHEN** el niño completa la secuencia
- **THEN** siguen existiendo una demostración y cuatro preguntas evaluables, y el refuerzo no se presenta como quinta pregunta

#### Scenario: Progresión inmutable
- **GIVEN** se usan pistas, reintentos y un refuerzo antes del cierre
- **WHEN** se calculan el resultado y el progreso
- **THEN** se aplican las reglas vigentes, el repaso queda excluido, las estrellas están entre 0 y 4, los desbloqueos no retroceden y no aparece la tabla 11
