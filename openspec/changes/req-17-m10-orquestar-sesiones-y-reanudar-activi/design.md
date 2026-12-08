# Design

## Context

La línea base ya separa `multiplo_progression_v1`, `multiplo_learning_history_v1` y el plan determinista local (`multiplo_activity_plan_v1`). El historial registra primer intento, pistas, repaso, abandono e interrupción; la generación #16 conserva semilla y versión, pero declara explícitamente que la recuperación por checkpoint pertenece a #17. La identidad opcional deriva las claves desde el namespace invitado o el `profileId` UUID validado. Véanse `proposal.md` y `specs/session-recovery-orchestration/spec.md` para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Añadir una máquina de estados local y pequeña para las cuatro fases, con transiciones confirmadas y un único checkpoint versionado por contexto.
- Reusar el plan y generador deterministas, el historial, la progresión, la práctica opcional, pistas, feedback y guía de voz existentes.
- Hacer atómicas desde la perspectiva del juego las operaciones `persistir → avanzar` y `registrar cierre`, con deduplicación por identificadores estables.
- Conservar continuidad en memoria cuando Web Storage no esté disponible y mantener visible el aviso de degradación.
- Probar el contrato en Node y Chromium local con mocks, incluyendo recarga real y namespaces aislados.

**Non-Goals:**

- No sincronizar checkpoints desde #4 ni crear endpoints, backend, base de datos o llamadas a `api.pilopia.com`.
- No modificar Pages, DNS, proxy, base path, workflows, el esquema de métricas ni las claves canónicas de progresión e historial.
- No cambiar la semántica matemática, estrellas, desbloqueos, número de preguntas evaluables, reglas de repaso, audio autorizado ni añadir IA/framework/dependencia.
- No tratar una recarga como abandono ni prometer recuperación después de borrar manualmente todos los datos locales.

## Decisions

### 1. Checkpoint local único, versionado y namespaced

Se reutilizará `createCheckpointStore` de #4, con su única clave `multiplo_checkpoint_v1_<namespace>_<productId>` por namespace/producto. El `sessionId` vivirá dentro del valor y será validado junto con `profileId`, `productId`, versión, checksum/forma y límites de tamaño; para el namespace `guest`, `profileId: null` será válido, mientras que cualquier perfil autorizado deberá aportar un UUID válido y no se aceptarán combinaciones de namespace/perfil cruzadas. No se creará una clave derivada de sesión ni un segundo almacén de checkpoint. El checkpoint tendrá el `plan` inmutable completo en un campo propio, fuera de `state`; `state` conservará fase, índice, actividad, estado de intento/pista/audio, estado de ayuda, ronda, tiempos monotónicos acumulados y marcadores de eventos ya registrados, respetando su límite de 16384 bytes. No duplicará el historial educativo ni reemplazará `multiplo_progression_v1` o `multiplo_learning_history_v1`.

Se elige el almacén existente con un único registro por namespace porque permite descubrir el checkpoint tras recargar, conservar el aislamiento ya definido por identidad y evitar dos fuentes de verdad. Un registro global o una clave con `sessionId` se rechazan porque mezclarían namespaces o impedirían descubrir la sesión sin un puntero.

El plan no se recuperará desde `multiplo_activity_plan_v1`: se guarda dentro del checkpoint namespaced y se valida contra sesión, semilla y versión. El almacenamiento global legado podrá permanecer para compatibilidad de la línea base, pero no será leído para reanudar una sesión ni podrá cruzar invitado y perfiles.

### 2. Transiciones confirmadas e idempotencia por eventos

Cada transición pública construirá el siguiente estado, persistirá el checkpoint y solo después actualizará la vista. La cuarta respuesta tendrá un identificador de cierre derivado de sesión/ronda; el registro del historial y las métricas consultará marcadores de cierre antes de insertar. Repetir el cierre o recuperar entre cierre y renderizado devolverá el mismo resultado sin duplicar.

Se elige idempotencia local explícita sobre confiar en que la UI no repita callbacks, porque recargas, doble clic y renderizados repetidos son escenarios del contrato. El flujo de #4 queda fuera: no se inventa idempotencia de API ni sincronización remota.

### 3. Reloj monotónico por tramo

El orquestador recibirá una fuente monotónica inyectable para pruebas y una fuente UTC únicamente para fechas de eventos. `visibilitychange`, cierre y recuperación terminarán el tramo activo; el nuevo tramo comenzará al continuar. El tiempo oculto no se reconstruirá con `Date.now` ni con la diferencia entre fechas de pared.

Esto conserva la regla del historial existente y permite pruebas deterministas de pestaña oculta, cambio de fecha UTC y reloj de pared inestable.

### 4. Recuperación defensiva y degradación en memoria

La recuperación leerá primero el registro de `createCheckpointStore` del namespace actual y validará versión, forma, namespace, plan y referencias de actividad antes de exponer el estado. Mientras exista un checkpoint válido y activo, `recoverInterruptedSession()` no finalizará ni limpiará la sesión/ronda activa: rehidratará sus mismos identificadores y marcadores para que la ronda continúe. La salida explícita marcará el checkpoint actual como terminal o lo limpiará antes de registrar el abandono; los checkpoints terminales no son recuperables. Solo si no existe un checkpoint válido activo se aplicará la clasificación histórica de interrupción, sin convertirla en abandono explícito. JSON corrupto, versión desconocida, `SecurityError` o cuota agotada producirán un estado no recuperable o un modo memoria, nunca una finalización inventada. El historial y progresión válidos se leerán por separado y no se sobrescribirán durante la recuperación.

Se elige fallar abierto para jugar sobre fallar cerrado porque la experiencia infantil no debe bloquearse por almacenamiento; el aviso hace visible que la continuidad puede perderse al cerrar.

### 5. Refuerzo como fase no evaluable

La evidencia de dos errores consecutivos y la acción «Otra forma» se derivarán mediante `contextual-feedback-strategy`; la orquestación solo cambiará a `reinforcement` y guardará el estado resultante en el checkpoint. No habrá una segunda detección ni ruta de feedback. El refuerzo reutilizará el motor/práctica local y tendrá sus propios identificadores; nunca llamará al registro de pregunta clásica ni a la lógica de estrellas/desbloqueo. El cierre esperará una decisión explícita de continuar o salir.

Esto mantiene separados los consumidores actuales de `advanceRound`, historial evaluable y dominio, y evita que una nueva fase se convierta accidentalmente en una quinta pregunta.

### 6. Validación y retiro

Se ampliarán los tests unitarios de generador, historial y transición y se añadirá una suite E2E al conjunto configurado, usando el Chromium local declarado. Se conservarán las pruebas clásicas y se verificará que los nuevos writers/callers no creen una ruta paralela. Si existe una ruta previa de salida o cierre que el orquestador sustituya, se migrará al adaptador único y se retirará solo después de ejecutar la regresión completa; no se eliminarán claves o migraciones históricas.

## Risks / Trade-offs

- [El checkpoint puede crecer con el plan] → Persistir el plan inmutable en `checkpoint.plan`, fuera de `state`; mantener `state` bajo 16384 bytes, validar ambos campos y conservar preguntas resueltas en el historial.
- [Una recarga durante una escritura puede dejar JSON parcial] → Escribir una representación completa versionada y aceptar solo el último registro estructuralmente válido; mantener el plan inmutable.
- [Un cambio de perfil durante una transición puede cruzar namespaces] → Capturar generación/contexto al crear la transición y rechazar escrituras cuyo contexto ya no sea actual.
- [El cierre puede recibir callbacks duplicados] → Usar la clave estable de sesión/ronda y un marcador de cierre antes de registrar estrellas o métricas.
- [Una salida explícita podría dejar una ronda reabrible] → Marcar terminal o limpiar el checkpoint del namespace antes del registro de abandono; la recuperación rechaza checkpoints terminales y la E2E comprueba salida seguida de recarga.
- [Web Storage puede estar bloqueado o lleno] → Continuar en memoria, anunciar degradación y no tocar progresión/historial válido.
- [La prueba de visibilidad puede variar entre navegadores] → Inyectar reloj monotónico y cubrir el evento en Chromium; el periodo no observado se trata siempre como no activo.
- [El plan de #16 y la recuperación divergen] → Recuperar el plan serializado del checkpoint y compararlo con versión/semilla antes de cargar la actividad; nunca regenerar silenciosamente.

## Migration Plan

1. Implementar el orquestador y su clave de checkpoint detrás del flujo local de partida, reutilizando los adaptadores actuales.
2. Añadir migración no destructiva: sesiones nuevas crean el checkpoint; ausencia de checkpoint conserva el inicio normal de la línea base; no se reescriben historial ni progresión.
3. Ejecutar QA local obligatorio (preparación Fola, build Pages, tests unitarios y E2E; métricas solo si se modifica su código), registrando códigos y evidencia real.
4. Para rollback, desactivar la entrada del orquestador y eliminar únicamente checkpoints del Change mediante una migración local segura; conservar `multiplo_progression_v1`, `multiplo_learning_history_v1`, planes y datos históricos válidos.
5. No hay despliegue ni migración remota en este Change; la revisión y eventual publicación siguen el PR y los gates del repositorio.
