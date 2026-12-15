# question-round-engine Specification

## Purpose
Define el motor de preguntas que convierte una ronda del MVP en cuatro actividades evaluables, con alternativas matemáticamente correctas, pistas, reintentos y evaluación pedagógica del primer intento.

## Requirements

### Requirement: La ronda presenta cuatro preguntas evaluables en el orden del MVP

La ruta de aventura SHALL sustituir la demostración más cuatro preguntas fijas por actividades evaluables distribuidas en los ciclos de calentamiento, entrenamiento y estiramiento. El plan SHALL conservar semilla y versión, separar primer intento, ayudas y repaso, y no SHALL imponer cuatro preguntas, un orden fijo de modalidades ni una pregunta de repaso por ciclo. Cada actividad evaluable nueva SHALL compartir el objetivo matemático habilitado que declara el plan; las actividades de repaso de otro objetivo SHALL quedar fuera de la evidencia autónoma y de la práctica acreditable del objetivo actual. Las actividades de reto o refuerzo SHALL quedar fuera de la evidencia autónoma; solo un primer intento correcto sin ayuda en una oportunidad evaluable puede alimentar dominio y progresión.

#### Scenario: Ciclo con cantidad variable
- **DADO** un ciclo válido con entre 5 y 13 actividades repartidas en sus fases, con 1–3 de calentamiento, 3–7 de entrenamiento y 1–3 de cierre
- **CUANDO** el niño recorre la aventura
- **ENTONCES** se ejecutan las actividades del plan sin añadir cuatro preguntas fijas ni exigir una quinta actividad evaluable

#### Scenario: Conserva primer intento y reintentos
- **DADO** una actividad evaluable cuyo primer intento fue incorrecto
- **CUANDO** el niño recibe ayuda y responde correctamente después
- **ENTONCES** se conserva el primer intento, el reintento no se convierte en autonomía y el juego continúa sin penalización

#### Scenario: Ronda de tabla 7 con repaso
- **DADO** un ciclo con objetivos actuales y anteriores habilitados
- **CUANDO** se completa el ciclo
- **ENTONCES** el plan mezcla actividades actuales y de repaso sin imponer cuatro preguntas

#### Scenario: Tabla 1 sin repaso inexistente
- **DADO** que solo está habilitada la tabla 1
- **CUANDO** se genera una actividad
- **ENTONCES** pertenece a la tabla 1 y no se inventa una tabla anterior

#### Scenario: Ejecuta las preguntas evaluables de una ronda
- **DADO** un plan de aventura con actividades evaluables
- **CUANDO** el niño continúa desde calentamiento a entrenamiento
- **ENTONCES** ejecuta las actividades del plan y no añade una actividad fija

#### Scenario: Celebra un acierto sin bloquear
- **DADO** un acierto en una actividad
- **CUANDO** se confirma la respuesta
- **ENTONCES** muestra feedback textual y permite continuar sin esperar audio o animación

#### Scenario: Presenta las modalidades en el orden obligatorio
- **DADO** un ciclo con modalidades elegibles
- **CUANDO** se seleccionan actividades
- **ENTONCES** el orden lo determina la semilla y el contexto, no una secuencia fija

#### Scenario: Cierra la ronda antes de cambiar de nivel
- **DADO** que el niño termina una actividad
- **CUANDO** navega a la siguiente
- **ENTONCES** permanece en el ciclo hasta su cierre y no cambia automáticamente de nivel

#### Scenario: Entrega el resultado inicial al cerrar
- **DADO** un ciclo con actividades evaluables confirmadas
- **CUANDO** llega al cierre
- **ENTONCES** entrega la evidencia de primer intento una sola vez

#### Scenario: Entrega el resultado de repaso por separado
- **DADO** que el plan contiene una actividad de repaso
- **CUANDO** se registra su resultado
- **ENTONCES** queda separado de la evidencia autónoma del objetivo actual

#### Scenario: Entrega factores de dominio sin contar repaso
- **DADO** un ciclo con actividades actuales y de repaso
- **CUANDO** se actualiza el progreso
- **ENTONCES** solo las oportunidades actuales elegibles contribuyen al dominio

#### Scenario: Celebra un acierto sin bloquear
- **DADO** el niño responde correctamente una actividad evaluable
- **CUANDO** el motor confirma la respuesta
- **ENTONCES** muestra felicitación breve y permite continuar sin exigir audio o animación

#### Scenario: Cien semillas respetan el objetivo habilitado
- **DADO** 100 semillas para tabla 2 y 100 semillas para tabla 5
- **CUANDO** se generan planes nuevos
- **ENTONCES** cada actividad evaluable coincide con su objetivo y un caso control con ambos factores fuera de la tabla es rechazado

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

El motor SHALL tratar la práctica manipulable como una actividad opcional dentro del entrenamiento, no como una fase independiente ni como una ruta evaluable clásica. Su resultado SHALL conservarse con su tipo y procedencia; no SHALL entrar en aciertos autónomos, repaso, factores de dominio, estrellas o desbloqueos.

#### Scenario: La práctica permanece dentro del entrenamiento
- **DADO** un ciclo con una actividad manipulable opcional
- **CUANDO** el jugador la abre, completa o abandona
- **ENTONCES** continúa el mismo entrenamiento sin crear una fase `reinforcement`, una quinta pregunta fija ni una ronda clásica adicional

#### Scenario: La práctica no añade preguntas
- **DADO** una actividad manipulable guiada forma parte del entrenamiento
- **CUANDO** el jugador la abre, completa o abandona
- **ENTONCES** el ciclo continúa con las actividades del plan y no aparece una pregunta fija adicional ni un acierto autónomo

#### Scenario: El resultado de práctica no contamina dominio
- **DADO** el jugador resuelve correctamente una construcción guiada con factores pendientes
- **CUANDO** se cierra la actividad y se actualiza el ciclo
- **ENTONCES** el resultado queda separado y no suma evidencia autónoma, estrellas, dominio ni desbloqueos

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

El motor SHALL fijar el resultado de `firstAttemptCorrect` en la primera respuesta de cada actividad evaluable y SHALL mantenerlo separado de intentos posteriores, pistas y ejercicios de refuerzo. La aventura SHALL registrar la evidencia por objetivo y factor, incluyendo primer intento, ayudas, representación, resultado y fecha local. Solo un primer intento correcto sin ayuda en una oportunidad evaluable cuyo payload comparta el objetivo habilitado SHALL alimentar el criterio de dominio y progresión; ninguna marca del ciclo puede convertir refuerzo guiado, ayuda, práctica manipulable o repaso de otro objetivo en oportunidad autónoma.

#### Scenario: Falla y acierta después
- **DADO** una actividad evaluable recibe una respuesta incorrecta y luego una correcta
- **CUANDO** se cierra la actividad
- **ENTONCES** `firstAttemptCorrect` permanece `false`, el niño puede continuar y la evidencia autónoma no aumenta por el acierto tardío

#### Scenario: Refuerzo no evaluable
- **DADO** el motor inicia un ejercicio equivalente de refuerzo dentro del entrenamiento
- **CUANDO** se registra su resultado
- **ENTONCES** no modifica el dominio, desbloqueos ni la evidencia autónoma

#### Scenario: Repaso de otro objetivo no acredita práctica
- **DADO** una actividad de repaso cuyo objetivo no coincide con la tabla habilitada del plan
- **CUANDO** el niño la resuelve correctamente en el primer intento y sin ayuda
- **ENTONCES** se registra con procedencia de repaso, pero no incrementa la práctica ni el dominio del objetivo habilitado

### Requirement: Conserva la estructura y reglas de evaluación de la ronda

La aventura SHALL conservar un ciclo con calentamiento, entrenamiento y estiramiento, entre 5 y 13 actividades distribuidas por el plan en proporción 1–3, 3–7 y 1–3, reintentos sin límite, historial clásico separado, desbloqueos no regresivos y ninguna tabla 11. La evaluación SHALL usar únicamente primeros intentos correctos sin ayuda y el criterio de al menos 3 aciertos autónomos en 4 oportunidades recientes, en dos formatos y dos ciclos distintos; no SHALL imponer una demostración más cuatro preguntas, una fase `reinforcement`, el umbral clásico 3/4 de una ronda, dos de las últimas tres rondas, siete factores `b` ni estrellas 0–4 como condición de dominio de la aventura.

#### Scenario: Ciclo sin pregunta adicional fija
- **DADO** un ciclo con actividades de calentamiento, entrenamiento y estiramiento
- **CUANDO** el niño completa la secuencia
- **ENTONCES** se evalúan las oportunidades marcadas por el plan sin añadir una demostración más cuatro preguntas ni convertir el refuerzo en una fase independiente

#### Scenario: Progresión de aventura separada del historial clásico
- **DADO** un ciclo con pistas, reintentos, repaso y refuerzo
- **CUANDO** se calculan el resultado y el progreso
- **ENTONCES** se aplica el criterio de 3 aciertos autónomos en 4 oportunidades, dos formatos y dos ciclos, mientras el historial clásico y las estrellas conservan su procedencia y no se convierten en dominio

#### Scenario: Ronda sin pregunta adicional
- **DADO** se ofrece apoyo y refuerzo dentro del entrenamiento
- **CUANDO** el niño completa el ciclo
- **ENTONCES** se mantienen las actividades del plan, sin añadir una quinta pregunta fija ni convertir el refuerzo en evidencia autónoma

#### Scenario: Progresión inmutable
- **DADO** se usan pistas, reintentos y un refuerzo antes del cierre
- **CUANDO** se calculan el resultado y el progreso
- **ENTONCES** se conserva el primer intento, el historial clásico queda separado, el criterio de aventura no retrocede y no aparece la tabla 11

### Requirement: La plantilla inicial valida selección numérica y reintento

Para la actividad nueva `multiplicacion-template-1` de índice 0 en `warming`, el sistema SHALL validar el valor seleccionado contra el producto de sus factores, no contra el payload por sí solo. SHALL generar exactamente una respuesta correcta y dos distractores distintos, dentro de 1–100, y fijar el ejercicio durante todos los intentos. Un error SHALL conservar las opciones usables y un acierto SHALL fijar el resultado e impedir que respuestas posteriores lo modifiquen.

#### Scenario: El producto determina la respuesta
- **DADO** una actividad con primer factor 2 y segundo factor 3
- **CUANDO** se muestran sus opciones y el niño selecciona una
- **ENTONCES** `6` es la única opción correcta, los distractores son distintos y el resultado se valida por `2 × 3`, aunque el payload contenga otros campos

#### Scenario: Las opciones no se regeneran
- **DADO** un ejercicio visible con tres opciones ordenadas
- **CUANDO** el niño responde incorrectamente y vuelve a intentarlo
- **ENTONCES** la operación, las tres opciones y su orden son idénticos al ejercicio inicial

#### Scenario: Respuesta correcta bloquea nuevos intentos
- **DADO** un ejercicio ya resuelto correctamente
- **CUANDO** se activa otra opción de respuesta
- **ENTONCES** no cambia el resultado, feedback, opciones ni estado de avance del ejercicio

### Requirement: La actividad inicial es operable sin ratón

Las tres opciones y `Continuar` SHALL ser controles nativos con foco visible, activables mediante toque, Tab, Enter y Espacio. El estado de respuesta SHALL exponerse en una región anunciable y SHALL comunicar error o acierto sin depender del color. La tarjeta SHALL permanecer utilizable a 360 px sin desplazamiento horizontal.

#### Scenario: El niño resuelve con teclado
- **DADO** el primer ejercicio visible en un viewport de 360 px
- **CUANDO** navega con Tab, activa una opción mediante Enter o Espacio y activa `Continuar` con teclado
- **ENTONCES** puede resolver y avanzar sin ratón ni desplazamiento horizontal

### Requirement: El adaptador de producto consume actividades obligatorias fuera del primer ejercicio

El adaptador SHALL reconocer una actividad obligatoria únicamente por la plantilla y el payload de producto soportados, sin depender de que la fase sea `warming` ni de que el índice sea `0`. SHALL validar la respuesta contra el producto de los factores del payload, mantener operación y opciones estables durante los reintentos, registrar el fallo sin convertirlo en acierto y fijar el acierto antes de permitir la transición.

#### Scenario: El payload de Entrenamiento determina la respuesta

- **DADO** una actividad obligatoria de producto en Entrenamiento con factores `2` y `4`
- **CUANDO** el niño responde `7` y después `8`
- **ENTONCES** el primer intento se conserva como incorrecto, `8` se reconoce como el producto correcto y las opciones no se regeneran entre ambos intentos

#### Scenario: El payload de Cierre determina la respuesta

- **DADO** una actividad obligatoria de producto en Cierre con una operación y tres opciones deterministas
- **CUANDO** el niño selecciona la respuesta correcta
- **ENTONCES** el resultado queda acertado, las respuestas quedan bloqueadas y el adaptador permite la transición únicamente una vez

### Requirement: Los ítems de otras familias quedan fuera del adaptador de producto

El adaptador SHALL rechazar o dejar sin transformar cualquier actividad cuyo payload no identifique la plantilla de producto soportada. Para esos ítems SHALL conservarse la familia, payload y tratamiento vigente; el adaptador SHALL NOT mostrarla como multiplicación ni acreditar un acierto de producto.

#### Scenario: Ítem de otra familia no se presenta como multiplicación

- **DADO** un ítem obligatorio de la familia de agrupaciones con payload válido para esa familia
- **CUANDO** se carga en Entrenamiento
- **ENTONCES** se presenta con su tratamiento de agrupaciones, no muestra una operación de multiplicación y no recibe un acierto del adaptador de producto

#### Scenario: Payload incompleto no activa producto

- **DADO** un ítem cuyo identificador parece relacionado con producto pero carece de los campos de payload soportados
- **CUANDO** se carga en Cierre
- **ENTONCES** el adaptador no inventa factores ni opciones, conserva el tratamiento vigente y no acredita resultado

### Requirement: El adaptador de series reutiliza respuesta, foco y avance único

Para actividades de series, la tarjeta SHALL consumir el payload de producto
completo, conservar el estado de respuesta durante los reintentos y mantener el
foco en el control relevante tras una acción. Un error SHALL registrar feedback
sin convertirlo en acierto; una respuesta correcta SHALL fijar el resultado y
permitir exactamente una transición posterior. La tarjeta SHALL permanecer
operable por teclado y toque, sin depender de color, audio o arrastre.

#### Scenario: Un error conserva el intento y el foco
- **DADO** una actividad de serie visible en la entrada normal de Aventura
- **CUANDO** el niño selecciona una opción incorrecta o comprueba un orden incorrecto
- **ENTONCES** la tarjeta conserva el estado editable, anuncia el error y deja el foco en un control utilizable

#### Scenario: Un acierto permite un único avance
- **DADO** una actividad de serie completada u ordenada correctamente
- **CUANDO** el niño comprueba y pulsa continuar más de una vez
- **ENTONCES** el resultado se fija y la aventura avanza una sola vez sin duplicar la actividad

### Requirement: Encontrar una operación evalúa el objetivo y no el producto pedido

`multiplicacion-template-2` SHALL presentar un objetivo declarado y opciones de operaciones. SHALL aceptar únicamente la operación cuyo producto corresponde al objetivo y SHALL rechazar una operación incompatible; la actividad no SHALL pedir que el niño calcule o escriba el producto.

#### Scenario: Una sola operación alcanza el objetivo
- **DADO** un objetivo declarado y tres operaciones candidatas
- **CUANDO** el niño elige la operación cuyo producto coincide con el objetivo
- **ENTONCES** la elección es válida, las otras opciones son incorrectas y no se solicita resolver el producto

#### Scenario: Una operación incompatible no habilita avance
- **DADO** un objetivo declarado y una operación candidata incompatible
- **CUANDO** el niño elige la opción incompatible
- **ENTONCES** la opción es rechazada, la actividad permanece pendiente y no se habilita `Continuar`

### Requirement: Relacionar grupos conserva la representación dirigida

`multiplicacion-template-3` SHALL presentar un arreglo inequívoco de grupos y opciones de expresión. Para un arreglo de 3 grupos de 2, SHALL aceptar `3×2` cuando esa sea la orientación indicada, rechazar una expresión incompatible y no SHALL pedir resolver el producto.

#### Scenario: Tres grupos de dos corresponden a tres por dos
- **DADO** un arreglo inequívoco de 3 grupos de 2 y opciones de expresión
- **CUANDO** el niño elige `3×2`
- **ENTONCES** la relación es válida y la actividad confirma la representación sin pedir el resultado numérico

#### Scenario: La orientación incompatible se rechaza
- **DADO** el mismo arreglo con una opción incompatible con la orientación indicada
- **CUANDO** el niño elige la opción incompatible
- **ENTONCES** la respuesta se rechaza, se conserva el arreglo y no se habilita el avance

### Requirement: Las rutas de interacción comparten validación y transición

La tarjeta de Aventura SHALL enviar al mismo estado de respuesta y al mismo
validador las acciones de arrastre, teclado, toque y clic para una serie o una
agrupación. Una respuesta correcta SHALL fijarse antes de habilitar el avance y
una respuesta incorrecta SHALL conservar el estado editable y el feedback,
independientemente de la ruta usada.

#### Scenario: Error por arrastre y corrección por botones

- **DADO** una serie o agrupación cuyo estado inicial no es válido
- **CUANDO** el niño intenta corregirla arrastrando y después usa los botones
- **ENTONCES** ambos intentos se validan con el mismo contrato, el error no
  reinicia el estado y la corrección válida habilita un único avance

#### Scenario: Acierto por arrastre no duplica el avance

- **DADO** una actividad que queda correcta al soltar un término u objeto
- **CUANDO** se disparan eventos de finalización o el niño pulsa Continuar más
  de una vez
- **ENTONCES** el resultado se entrega una sola vez y la actividad no registra
  un segundo acierto ni cambia de actividad dos veces

### Requirement: La interacción conserva progreso ante cancelación o destino inválido

La ejecución de una acción de arrastre SHALL mantener separados el estado
transitorio del gesto y el estado confirmado de la actividad. Cancelar o soltar
fuera de destino SHALL producir el mismo resultado observable que no realizar
la acción, sin alterar evidencia, progreso, estrellas o desbloqueos.

#### Scenario: Gesto inválido no cambia progreso

- **DADO** una actividad con progreso y estado lógico confirmados
- **CUANDO** el niño inicia un arrastre y lo cancela o lo suelta fuera de
  destino
- **ENTONCES** el estado confirmado y el progreso permanecen idénticos, el
  elemento sigue disponible y la actividad puede continuar por controles
  equivalentes

### Requirement: Las actividades obligatorias conectadas comparten un contrato de resolución

Toda actividad obligatoria conectada a la aventura SHALL delegar la respuesta visible al validador de su propia familia y SHALL habilitar la transición solo después de una respuesta válida. Un error, una acción sin respuesta o una segunda acción posterior al acierto SHALL conservar el estado confirmado, el primer intento y la evidencia sin duplicarlos. El motor SHALL distinguir una actividad explícitamente opcional de una obligatoria; no SHALL convertir una plantilla obligatoria desconocida o incompleta en una actividad resuelta ni inventar opciones, factores o resultados.

#### Scenario: Una respuesta incorrecta no habilita avance

- **DADO** una actividad obligatoria conectada de cualquier familia con su tarjeta visible
- **CUANDO** el niño responde incorrectamente y pulsa `Continuar`
- **ENTONCES** el validador conserva el payload y el índice, registra el intento real sin éxito y mantiene bloqueada la transición

#### Scenario: Una respuesta válida habilita un único avance

- **DADO** la misma actividad obligatoria después de un error
- **CUANDO** el niño responde correctamente y pulsa `Continuar` más de una vez
- **ENTONCES** el resultado se fija, la aventura avanza una sola vez y no duplica evidencia ni actividad

#### Scenario: Plantilla obligatoria desconocida no simula resolución

- **DADO** un payload obligatorio sin plantilla, validador o datos suficientes
- **CUANDO** se carga la tarjeta desde la entrada normal de Aventura
- **ENTONCES** no se fabrica una actividad ni una respuesta correcta, no se registra aprendizaje y se ofrece una salida segura al niño

#### Scenario: La omisión queda limitada a retos opcionales

- **DADO** un reto marcado como opcional y una actividad obligatoria conectada
- **CUANDO** el niño omite el reto y trata de omitir la actividad obligatoria
- **ENTONCES** solo el reto opcional se omite sin penalización; la actividad obligatoria permanece pendiente y no cambia la evidencia
