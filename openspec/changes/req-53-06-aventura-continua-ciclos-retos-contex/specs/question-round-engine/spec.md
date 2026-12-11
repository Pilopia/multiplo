## MODIFIED Requirements

### Requirement: La ronda presenta cuatro preguntas evaluables en el orden del MVP

La ruta de aventura SHALL sustituir la demostración más cuatro preguntas fijas por actividades evaluables distribuidas en los ciclos de calentamiento, entrenamiento y estiramiento. El plan SHALL conservar semilla y versión, separar primer intento, ayudas y repaso, y no SHALL imponer cuatro preguntas, un orden fijo de modalidades ni una pregunta de repaso por ciclo. Las actividades de reto o refuerzo SHALL quedar fuera de la evidencia autónoma; solo un primer intento correcto sin ayuda en una oportunidad evaluable puede alimentar dominio y progresión.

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

### Requirement: Separa evidencia inicial, reintentos y refuerzo

El motor SHALL fijar el resultado de `firstAttemptCorrect` en la primera respuesta de cada actividad evaluable y SHALL mantenerlo separado de intentos posteriores, pistas y ejercicios de refuerzo. La aventura SHALL registrar la evidencia por objetivo y factor, incluyendo primer intento, ayudas, representación, resultado y fecha local. Solo un primer intento correcto sin ayuda en una oportunidad evaluable SHALL alimentar el criterio de dominio y progresión; ninguna marca del ciclo puede convertir refuerzo guiado, ayuda o práctica manipulable en oportunidad autónoma.

#### Scenario: Falla y acierta después
- **DADO** una actividad evaluable recibe una respuesta incorrecta y luego una correcta
- **CUANDO** se cierra la actividad
- **ENTONCES** `firstAttemptCorrect` permanece `false`, el niño puede continuar y la evidencia autónoma no aumenta por el acierto tardío

#### Scenario: Refuerzo no evaluable
- **DADO** el motor inicia un ejercicio equivalente de refuerzo dentro del entrenamiento
- **CUANDO** se registra su resultado
- **ENTONCES** no modifica el dominio, desbloqueos ni la evidencia autónoma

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
