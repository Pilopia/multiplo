# session-recovery-orchestration Specification

## Purpose

Orquesta una práctica local en fases y conserva un checkpoint recuperable que permite continuar la misma actividad sin perder contexto ni cambiar la evaluación histórica de la ronda.

## Requirements

### Requirement: Organiza una sesión con plan versionado y fases explícitas

El sistema SHALL crear un plan local inmutable con identificador, versión, semilla, objetivo, actividades, fase, índice, intentos, primer intento, pistas y estados independientes de ayuda y audio. Las únicas fases de aventura SHALL ser `warming`, `practice` y `closing`, correspondientes a calentamiento, entrenamiento y estiramiento; el entrenamiento podrá contener descubrimiento, práctica, refuerzo y reto contextual sin crear una fase `reinforcement`. La orientación de cinco a diez minutos SHALL ser informativa y no un temporizador.

#### Scenario: Organiza una aventura con tres fases
- **DADO** un plan de aventura iniciado
- **CUANDO** se crea la sesión local
- **ENTONCES** conserva su plan y semilla, presenta calentamiento, entrenamiento y estiramiento, y permite omitir un reto contextual sin abandonar el ciclo

#### Scenario: Organiza una sesión con calentamiento, práctica y cierre
- **DADO** un plan de sesión iniciado
- **CUANDO** se crea la sesión local
- **ENTONCES** conserva su plan y semilla durante el ciclo, presenta conceptos previos en `warming`, trabaja el objetivo y sus apoyos en `practice`, y muestra en `closing` un resumen amable con continuar o salir

#### Scenario: La adaptación no crea una fase adicional
- **DADO** que el niño comete dos errores o solicita ayuda durante el entrenamiento
- **CUANDO** el plan ofrece otra representación, menor dificultad o descanso
- **ENTONCES** el apoyo permanece dentro de `practice` y no aparece una fase `reinforcement` independiente

### Requirement: Persiste el checkpoint antes de cada transición

El sistema SHALL conservar el mismo almacén y namespace del checkpoint existente y escribir nuevos checkpoints con `version: 2`. El sobre SHALL conservar `namespace`, `profileId`, `productId`, `sessionId`/`cycleId`, `terminal` y el plan inmutable completo en `plan`, fuera de `state`. El plan v2 SHALL admitir 5–13 actividades distribuidas entre `warming`, `practice` y `closing`, con 1–3, 3–7 y 1–3 actividades respectivamente; `state` SHALL contener solo el estado operativo necesario y respetar 16384 bytes. La lectura SHALL aceptar checkpoint v1, validar `namespace`, `profileId`, `productId` y `terminal`, y migrarlo de forma repetible a v2 sin fabricar resultados ni borrar historial. Un plan v1 de cuatro actividades SHALL ser únicamente una excepción de compatibilidad de solo lectura, no un plan de aventura v2 válido. No se creará un segundo formato o almacén.

#### Scenario: Guarda un plan de aventura grande
- **DADO** un plan v2 de aventura cuyo plan completo supera 16384 bytes
- **CUANDO** se escribe el checkpoint
- **ENTONCES** el plan permanece fuera de `state`, `state` no supera 16384 bytes y se conservan namespace, perfil, producto y terminal

#### Scenario: Migra un checkpoint v1
- **DADO** un checkpoint v1 válido con cuatro actividades, contexto correcto y no terminal
- **CUANDO** se recupera
- **ENTONCES** se lee como excepción de compatibilidad de solo lectura, migra de forma repetible al sobre v2, conserva los marcadores y no duplica evidencia; el plan no se considera un plan de aventura v2 nuevo válido

#### Scenario: Migra la fase histórica de refuerzo
- **DADO** un checkpoint v1 válido cuyo `state.phase` es `reinforcement`
- **CUANDO** se recupera
- **ENTONCES** la fase se mapea a `practice` y conserva `activityIndex`, intentos y marcadores sin perder continuidad ni crear una fase v2 adicional

#### Scenario: Rechaza contexto o terminal inválido
- **DADO** un checkpoint v1 o v2 de otro namespace/producto o marcado terminal
- **CUANDO** se intenta recuperar
- **ENTONCES** se rechaza antes de rehidratar y no se crea una finalización ficticia

#### Scenario: Guarda antes de avanzar
- **DADO** una transición confirmada de aventura
- **CUANDO** cambia la actividad o fase
- **ENTONCES** persiste primero un checkpoint v2 compatible

#### Scenario: Recupera la actividad tras una recarga
- **DADO** un checkpoint v2 válido
- **CUANDO** se recarga la aplicación
- **ENTONCES** recupera el mismo ciclo, plan, actividad y semilla

#### Scenario: Persiste un checkpoint invitado y un plan grande
- **DADO** un invitado con plan cuyo JSON completo supera 16384 bytes
- **CUANDO** se escribe el checkpoint
- **ENTONCES** el plan queda fuera de `state` y `state` respeta el límite

#### Scenario: Rechaza un checkpoint manipulado de otro contexto
- **DADO** un checkpoint con namespace, perfil o producto distinto
- **CUANDO** se intenta recuperar
- **ENTONCES** se rechaza antes de exponer el estado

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

El cierre SHALL conservar por separado el historial clásico y la evidencia de aventura. Solo un primer intento correcto sin ayuda en una oportunidad evaluable puede contar como autonomía; las actividades guiadas, repaso, refuerzo y práctica manipulable no SHALL contar como dominio autónomo. El avance SHALL usar al menos 3 aciertos autónomos en 4 oportunidades recientes, en dos formatos y dos ciclos distintos. El cierre SHALL conservar tablas 1–10, semántica `a×b = a grupos de b`, estrellas e historial clásicos con procedencia, desbloqueos no regresivos y ninguna tabla 11, sin aplicar los umbrales clásicos de 3/4, dos de tres rondas o siete factores como condición de aventura. Confirmar la última transición del ciclo SHALL registrar ciclo, evidencia, métricas y operaciones pendientes como máximo una vez.

#### Scenario: El cierre conserva evaluación de aventura e historial
- **DADO** un ciclo con calentamiento, entrenamiento, estiramiento, repaso y refuerzo
- **CUANDO** se completa el ciclo
- **ENTONCES** se registran por separado las oportunidades autónomas, la evidencia guiada y el historial clásico, y el avance usa el criterio de aventura sin fabricar dominio

#### Scenario: El cierre conserva la evaluación original
- **DADO** un ciclo de aventura con actividades guiadas, oportunidades autónomas y repaso
- **CUANDO** se completa el ciclo
- **ENTONCES** las oportunidades autónomas producen la evidencia de aventura, mientras la evaluación clásica permanece separada y no se mezclan repaso, refuerzo ni historial en el dominio

#### Scenario: Recargar después del cierre no duplica
- **DADO** que se confirmó la transición final del ciclo
- **CUANDO** se recupera el checkpoint entre el cierre y su renderizado
- **ENTONCES** se recuperan ciclo, evidencia, métricas y operaciones pendientes sin duplicar resultados ni cambiar desbloqueos

#### Scenario: Recargar después de la cuarta respuesta no duplica
- **DADO** que una respuesta de un ciclo clásico ya fue confirmada y su historial fue conservado
- **CUANDO** se recupera el checkpoint entre el cierre y su renderizado
- **ENTONCES** se mantiene la procedencia clásica sin duplicar ronda, estrellas, métricas ni evidencia de aventura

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

### Requirement: La QA recupera cada fase sin duplicar evidencia
La QA SHALL interrumpir y recargar ciclos sintéticos en cada fase vigente, verificar que se retoma el checkpoint correspondiente y demostrar que historial, evidencia y cierre no se duplican.

#### Scenario: Recuperar un ciclo interrumpido en cada fase
- **DADO** un ciclo sintético interrumpido en calentamiento, entrenamiento o estiramiento
- **CUANDO** se recarga la aplicación
- **ENTONCES** se retoma el mismo checkpoint, fase y actividad, sin duplicar evidencia ni cierre

### Requirement: Reanuda una actividad parcial con decisión de continuidad
Al reanudar una sesión, el sistema SHALL rehidratar la identidad estable de la actividad y el estado parcial confirmado dentro de la fase y posición recuperadas. SHALL exponer al recorrido infantil si puede continuar esa actividad; si no puede, SHALL conservar la sesión y ofrecer una nueva actividad sin inventar una resolución ni alterar el plan original.

#### Scenario: La aventura vuelve al mismo ejercicio parcial
- **DADO** un checkpoint válido de una aventura en `practice` con actividad, índice, intento y datos parciales confirmados
- **CUANDO** el niño entra por Inicio y elige continuar
- **ENTONCES** se muestra la misma actividad en la misma posición y puede continuar desde el estado parcial, sin regenerar el plan ni duplicar evidencia

#### Scenario: La actividad no continuable no fabrica un resultado
- **DADO** una sesión recuperada cuyo estado parcial no supera la validación de la mecánica
- **CUANDO** se intenta continuar
- **ENTONCES** la aventura conserva el plan y evidencia válidos, marca la actividad como no continuable y ofrece iniciar una actividad segura sin registrar acierto, error o cierre ficticio

### Requirement: Rehidrata intentos, ayudas y feedback de resolución
La recuperación SHALL conservar el orden y la identidad de los intentos, la ayuda usada y el feedback de resolución confirmado de la actividad. Una confirmación repetida tras recarga SHALL ser idempotente y no SHALL convertir una corrección posterior en un primer intento nuevo.

#### Scenario: Un intento corregido conserva su procedencia
- **DADO** un ejercicio con primer intento incorrecto, corrección posterior y una ayuda registrada
- **CUANDO** se recarga antes de la siguiente actividad
- **ENTONCES** se recuperan ambos intentos en orden, la ayuda y el feedback, y el primer intento continúa marcado como incorrecto
