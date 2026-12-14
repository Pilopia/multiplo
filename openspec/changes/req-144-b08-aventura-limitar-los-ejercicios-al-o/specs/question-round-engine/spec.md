# Spec Delta

## MODIFIED Requirements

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
