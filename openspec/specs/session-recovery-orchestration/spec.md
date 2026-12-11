# session-recovery-orchestration Specification

## Purpose

Orquesta una práctica local en fases y conserva un checkpoint recuperable que permite continuar la misma actividad sin perder contexto ni cambiar la evaluación histórica de la ronda.

## Requirements

### Requirement: Organiza una sesión con plan versionado y fases explícitas
El sistema SHALL crear un plan local inmutable con identificador, versión, semilla, objetivo, actividades, fase, índice, intentos, primer intento, pistas y estados independientes de ayuda y audio. Las únicas fases SHALL ser `warming`, `practice`, `reinforcement` y `closing`; la orientación de cinco a diez minutos SHALL ser informativa y no un temporizador.

#### Scenario: Organiza una sesión con calentamiento, práctica y cierre
- **DADO** un plan de sesión iniciado
- **CUANDO** se crea la sesión local
- **ENTONCES** conserva su plan y semilla durante la sesión, presenta conceptos previos en `warming`, trabaja el objetivo en `practice`, ofrece refuerzo opcional y muestra en `closing` un resumen amable con continuar o salir.

### Requirement: Persiste el checkpoint antes de cada transición
El sistema SHALL confirmar y persistir, antes de publicar una transición de actividad o fase, una extensión del checkpoint de sesión existente. El sobre SHALL conservar el `plan` inmutable completo en un campo propio separado de `state`; `state` SHALL contener actividad actual, semilla, ayudas, datos actuales, evidencia, operaciones pendientes, repaso, tiempos activos monotónicos e identificadores estables sin superar 16384 bytes. SHALL conservar `version` —el campo exigido por `validateSessionCheckpoint`—, `namespace`, `sessionId` —que este Change puede exponer como `cycleId` con equivalencia uno a uno—, `profileId`, `productId` y la marca `terminal`. `profileId` SHALL ser `null` únicamente para `guest`; el `productId` SHALL corresponder al producto validado por `createCheckpointStore`. No se creará un segundo formato de checkpoint ni se perderán los marcadores que evitan duplicar resultados y evidencias.

#### Scenario: Guarda antes de avanzar
- **DADO** una transición de sesión confirmada en un namespace invitado o de perfil
- **CUANDO** la aplicación avanza a la siguiente actividad o fase
- **ENTONCES** persiste antes del avance un checkpoint compatible con `validateSessionCheckpoint`, con `version`, `namespace`, `sessionId`/`cycleId`, `profileId`, `productId`, `terminal`, el plan completo fuera de `state` y un `state` de como máximo 16384 bytes

#### Scenario: Recupera la actividad tras una recarga
- **DADO** un checkpoint con plan inmutable, semilla, ayudas y `state` válido
- **CUANDO** se recarga la aplicación
- **THEN** recupera el mismo `sessionId`/`cycleId`, plan, actividad y semilla del namespace actual, no regenera la actividad y no rehidrata un checkpoint marcado `terminal`.

#### Scenario: Persiste un checkpoint invitado y un plan grande
- **DADO** una sesión invitada de tabla 10 con `profileId: null` y un plan inmutable que supera 16384 bytes
- **CUANDO** se escribe y después se lee el checkpoint del namespace `guest`
- **ENTONCES** la escritura y lectura son válidas, el plan completo se conserva fuera de `state`, `state` respeta 16384 bytes, `productId` coincide con el producto validado y ningún perfil autorizado puede descubrirlo.

#### Scenario: Rechaza un checkpoint manipulado de otro contexto
- **DADO** que existe un checkpoint con `namespace`, `profileId` o `productId` distinto del contexto activo
- **CUANDO** se intenta recuperar la sesión
- **ENTONCES** se rechaza antes de rehidratar, no se muestra su estado y se conserva la sesión actual o se ofrece iniciar una nueva

### Requirement: Distingue recuperación de abandono explícito
Una recarga, cierre inesperado o pestaña ocultada SHALL mantener una sesión incompleta recuperable y no SHALL registrar abandono. Una elección explícita de salir SHALL limpiar o marcar como terminal el checkpoint del namespace actual antes de registrar una única interrupción abandonada; un checkpoint terminal no SHALL rehidratarse ni contar la ronda como completada.

#### Scenario: Recarga inesperada permanece recuperable
- **DADO** una sesión incompleta
- **CUANDO** ocurre una recarga o cierre inesperado
- **ENTONCES** la sesión permanece recuperable y no aumenta el abandono explícito.

#### Scenario: Salir registra abandono una sola vez
- **DADO** una sesión incompleta
- **CUANDO** la persona elige salir explícitamente
- **ENTONCES** se invalida el checkpoint activo antes de registrar el abandono incompleto, se registra una sola vez y la ronda no se marca como completada.

#### Scenario: Salir y recargar no rehidrata
- **DADO** una sesión incompleta con un checkpoint válido
- **CUANDO** la persona elige salir explícitamente y luego recarga la aplicación
- **ENTONCES** la ronda no se reabre, no se ofrece continuar desde ese checkpoint y el abandono permanece registrado una sola vez.

### Requirement: Ofrece refuerzo opcional sin convertirlo en evaluación
El sistema SHALL no obligar al refuerzo cuando no haya evidencia local de dificultad. Con dos errores consecutivos como criterio provisional, SHALL poder ofrecer refuerzo opcional que no obligue a finalizar, no sustituya las cuatro preguntas clásicas, no conceda estrellas y no se contabilice como pregunta clásica.

#### Scenario: No fuerza refuerzo sin dificultad
- **DADO** que la práctica no contiene evidencia local de dificultad
- **CUANDO** finaliza la práctica
- **ENTONCES** la persona puede continuar al cierre sin realizar refuerzo.

#### Scenario: Ofrece refuerzo ante dos errores consecutivos
- **DADO** que existen dos errores consecutivos
- **CUANDO** se completa la práctica
- **ENTONCES** se ofrece refuerzo opcional y calentamiento, práctica adicional y refuerzo permanecen fuera de las cuatro preguntas, estrellas y preguntas clásicas.

### Requirement: Conserva la evaluación histórica y cierra de forma idempotente
El cierre SHALL conservar la evaluación original: solo las cuatro preguntas de la ronda afectan aciertos, estrellas y desbloqueos; el repaso y refuerzo quedan excluidos. La tabla 1 SHALL mantener el umbral de al menos 3/4, las tablas 2–10 dos de las últimas tres rondas calificadas, siete factores `b` distintos acertados inicialmente, estrellas de 0–4, desbloqueos no regresivos y ninguna tabla 11. Confirmar la cuarta respuesta SHALL registrar ronda, estrellas, métricas y evidencia como máximo una vez.

#### Scenario: El cierre conserva la evaluación original
- **DADO** un flujo con calentamiento, práctica, refuerzo y cierre
- **CUANDO** se completa la ronda
- **ENTONCES** solo las cuatro preguntas evaluables producen su resultado y se conservan todas las reglas históricas de puntuación, repaso excluido y sin tabla 11.

#### Scenario: Recargar después de la cuarta respuesta no duplica
- **DADO** que se confirmó la cuarta respuesta
- **CUANDO** se registra la ronda y se recarga entre el cierre y su renderizado
- **ENTONCES** se recupera el checkpoint sin duplicar ronda, estrellas, métricas ni evidencia.

### Requirement: Reanuda el tiempo únicamente durante tramos activos
El sistema SHALL medir cada tramo visible con un reloj monotónico y SHALL excluir todo periodo oculto o cerrado. Al reanudar, SHALL comenzar un nuevo tramo monotónico sin calcular duración mediante diferencias del reloj de pared.

#### Scenario: La pestaña oculta no suma tiempo
- **DADO** un tramo activo de la sesión
- **CUANDO** la pestaña queda oculta o cerrada
- **ENTONCES** el periodo oculto o cerrado no se suma y, al reanudar, inicia un tramo monotónico nuevo.

### Requirement: Degrada de forma segura ante estado inválido o almacenamiento fallido
Si el checkpoint está corrupto o es incompatible, el sistema SHALL conservar el historial válido, informar que la sesión no es recuperable, permitir una nueva sesión y no inventar una finalización. Si falla el almacenamiento, SHALL permitir continuar en memoria y mostrar un aviso sin bloquear el juego.

#### Scenario: Checkpoint corrupto no inventa cierre
- **DADO** un checkpoint corrupto o incompatible
- **CUANDO** se intenta recuperar la sesión
- **ENTONCES** conserva el historial válido, informa la imposibilidad de recuperar, permite iniciar una sesión nueva y no crea una finalización ficticia.

#### Scenario: Storage fallido mantiene el juego
- **DADO** que el almacenamiento local falla
- **CUANDO** se intenta persistir un checkpoint
- **ENTONCES** la partida continúa en memoria, muestra un aviso y no bloquea la experiencia.

### Requirement: Mantiene voz, texto, accesibilidad, invitado y perfiles aislados
La sesión SHALL conservar HTML, CSS, JavaScript, accesibilidad, voz Fola y texto de respaldo; un fallo de audio SHALL ser no bloqueante. Al crear, recuperar o cambiar una sesión SHALL respetar el namespace seleccionado, separar historial por perfil e invitado y mantener identificadores estables sin mezclar sesiones. No SHALL introducir cuenta obligatoria, framework pesado, backend propio, IA en runtime, dependencia de audio nueva ni servicio externo.

#### Scenario: Cambiar de perfil no mezcla historial
- **DADO** un namespace de invitado o un perfil autorizado
- **CUANDO** se crea, recupera o cambia una sesión
- **ENTONCES** solo se usa el namespace seleccionado, los historiales permanecen separados y los identificadores estables se conservan.

#### Scenario: Audio no disponible conserva texto y juego
- **DADO** una sesión local del juego gratuito sin cuenta obligatoria
- **CUANDO** falla Fola o un efecto de audio
- **ENTONCES** texto, controles, accesibilidad, progreso y navegación siguen disponibles sin red ni bloqueo.

### Requirement: Usa generación local y conserva el historial al iniciar una variante
Al iniciar una nueva sesión de práctica, el sistema SHALL solicitar al generador determinista una variante válida con semilla nueva, sin mutar ni borrar sesiones o rondas anteriores. La recuperación SHALL leer el plan y checkpoint existentes en vez de regenerarlos.

#### Scenario: Nueva sesión produce variante sin perder historial
- **DADO** historial de sesiones o rondas anteriores
- **CUANDO** se inicia una nueva sesión y se elige practicar
- **ENTONCES** se produce una variante reproducible y el historial existente permanece intacto.

### Requirement: Verifica el cambio con QA local y datos sintéticos
Las validaciones SHALL ejecutarse solo con activos versionados, mocks locales, datos sintéticos y el motor existente. SHALL cubrir recarga en las cuatro fases, error y pista previos, cierre repetido, cambio de perfil, pestaña oculta, corrupción, modo offline y recarga tras la cuarta respuesta; SHALL preparar Fola, construir Pages y ejecutar los comandos declarados del repositorio cuando se implemente, sin despliegue, workflows remotos, API pública, DNS ni navegación a destinos públicos.

#### Scenario: La regresión de recuperación cubre todos los estados
- **DADO** una sesión en `warming`, `practice`, `reinforcement` o `closing`
- **CUANDO** se ejecutan las pruebas locales con datos sintéticos
- **ENTONCES** existe evidencia observable de cada recarga, error, pista, cierre repetido, cambio de perfil, pestaña oculta, corrupción, offline y recarga posterior a la cuarta respuesta.

#### Scenario: La preparación usa el paquete Fola autorizado
- **DADO** que existe la caché local o se proporciona una ruta local al ZIP autorizado
- **CUANDO** se ejecuta `npm run prepare:fola`
- **ENTONCES** se valida el SHA-256 y manifiesto de 490 clips sin inventar audios, inspeccionar el repositorio histórico ni convertir la preparación en una prueba contra sitios públicos.
