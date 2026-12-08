## MODIFIED Requirements

### Requirement: Delimita sesiones, abandonos e interrupciones

La capacidad SHALL conservar una sesión y ronda activas cuando exista un checkpoint válido y activo del namespace actual. `recoverInterruptedSession()` SHALL leer y validar primero ese checkpoint, rehidratar la misma sesión/ronda y dejar su estado activo; no SHALL marcarla como `interrupted`, agregar `roundsInterrupted`, borrar el contexto activo ni crear otra sesión antes de ofrecer reanudar o salir. Solo una salida explícita SHALL invalidar (limpiar o marcar terminal) el checkpoint antes de cambiar la ronda incompleta a abandonada. Un checkpoint terminal no SHALL rehidratarse. La recuperación SHALL conservar los identificadores y marcadores de preguntas ya registrados para que la misma ronda y sus métricas se agreguen como máximo una vez.

#### Scenario: El historial conserva una ronda respaldada por checkpoint
- **DADO** una sesión y ronda activas con un checkpoint válido que contiene la misma sesión, ronda y plan
- **CUANDO** se inicializa el historial después de una recarga
- **ENTONCES** se rehidrata el estado activo, no aumenta `roundsInterrupted`, no se crea otra sesión y la ronda puede continuar desde el índice guardado.

#### Scenario: Un checkpoint ausente mantiene la semántica histórica de interrupción
- **DADO** una sesión activa persistida sin checkpoint válido recuperable
- **CUANDO** se inicializa el historial
- **ENTONCES** se conserva la clasificación de interrupción de la capacidad canónica, sin marcarla como abandono explícito ni inventar una finalización.

#### Scenario: Recuperar no duplica preguntas ni métricas
- **DADO** un checkpoint con preguntas ya registradas y marcadores de cierre parciales
- **CUANDO** se reanuda y se vuelve a confirmar una transición o el cierre
- **ENTONCES** los eventos existentes se reutilizan y cada pregunta, ronda, estrella, métrica y evidencia aparece una sola vez.

#### Scenario: La carga inicial no crea una sesión
- **DADO** el jugador abre la página sin iniciar una actividad
- **CUANDO** se carga Inicio
- **ENTONCES** no se crea una sesión ni se registra tiempo de práctica.

#### Scenario: Varias rondas forman una sesión
- **DADO** el jugador inicia una ronda y después la repite o avanza a otra
- **CUANDO** completa ambas sin volver a Inicio
- **ENTONCES** el historial conserva una sesión con dos rondas concluidas.

#### Scenario: El retorno explícito abandona una ronda incompleta
- **DADO** una ronda tiene preguntas pendientes
- **CUANDO** el jugador vuelve explícitamente a Inicio
- **ENTONCES** se invalida el checkpoint del namespace antes del registro, la ronda se cuenta como iniciada y abandonada, no como completada, y la sesión se cierra.

#### Scenario: Recargar después del retorno explícito no reabre la ronda
- **DADO** una ronda incompleta con checkpoint válido
- **CUANDO** el jugador vuelve explícitamente a Inicio y después recarga
- **ENTONCES** el checkpoint ya no es recuperable, la ronda no se rehidrata y el abandono aparece una sola vez.

#### Scenario: Una interrupción no se convierte en abandono
- **DADO** hay una sesión o ronda activa con evidencia local suficiente
- **CUANDO** la página se recarga o se cierra inesperadamente y vuelve a abrirse sin checkpoint recuperable
- **ENTONCES** el sistema marca la actividad anterior como interrumpida sin inventar hora de fin ni incrementar el conteo de abandonos explícitos.
