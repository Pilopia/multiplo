# Spec Delta

## MODIFIED Requirements

### Requirement: Calcula métricas y deltas agregados sin identificar jugadores

El sistema SHALL calcular, mediante funciones puras, precisión de primer intento, finalización de rondas, preguntas con pista, reintentos adicionales, tiempo activo y resultados por tabla y par dirigido. Un denominador vacío SHALL producir `null`/«Sin datos», nunca un porcentaje cero ficticio. Los datos actuales y de repaso SHALL poder agregarse por separado. El sistema SHALL producir deltas agregados por fecha UTC y tabla, con desgloses por par `a×b` cuando correspondan; cada evento SHALL atribuirse una sola vez a su fecha de ocurrencia, incluso si la sesión abarca más de un día. Los datos no SHALL incluir nombre, edad, escuela, correo, IP, ubicación, identificador persistente de niño/dispositivo, ni métricas de usuarios únicos. Los deltas de métricas anónimas SHALL transmitirse únicamente a la API común `https://api.pilopia.com` cuando la opción de envío esté habilitada expresamente por una autorización de privacidad y operación documentada; por defecto estará deshabilitada. El endpoint legado `/api/metrics` SHALL conservarse solo como rollback aislado, nunca como destino activo o fallback automático. La transmisión SHALL ser independiente de la persistencia local y no SHALL bloquear el juego, el audio ni el progreso.

#### Scenario: Calcula métricas de una pregunta corregida
- **GIVEN** una pregunta tuvo primer intento incorrecto, tres intentos totales y una pista
- **WHEN** se generan las métricas
- **THEN** la precisión inicial suma cero aciertos, los reintentos adicionales suman dos y una pregunta cuenta con pista

#### Scenario: Denominador vacío
- **GIVEN** no hay preguntas resueltas en el periodo
- **WHEN** se calcula la precisión
- **THEN** el resultado es `null`/«Sin datos», no `0%`

#### Scenario: Atribución UTC al cruzar de día
- **GIVEN** una sesión contiene preguntas resueltas en dos fechas UTC distintas
- **WHEN** se producen sus deltas
- **THEN** cada pregunta y sus contadores se atribuyen una vez a la fecha UTC de su resolución, sin duplicar la sesión ni mover el repaso a otra tabla

#### Scenario: El agregado no permite métricas individuales
- **GIVEN** se genera un resumen local para una fecha y tabla
- **WHEN** se inspeccionan sus datos
- **THEN** contiene contadores y agregados por operación, pero no un perfil, identificador o historial individual exportable

#### Scenario: Envío apagado no crea cola transmisible
- **GIVEN** la opción de telemetría no ha recibido autorización explícita
- **WHEN** termina una ronda
- **THEN** los agregados permanecen locales y no se crea ni conserva un lote para transmisión posterior

#### Scenario: Envío autorizado conserva juego y progreso independientes
- **GIVEN** privacidad y operación aprobaron la transmisión y la opción está habilitada
- **WHEN** se cierra una ronda
- **THEN** se encola como máximo un lote agregado con UUID v4 estable y fecha UTC para `https://api.pilopia.com`, sin datos personales, y cualquier fallo de transmisión deja intactos el progreso, audio y navegación

#### Scenario: El legado permanece aislado para rollback
- **GIVEN** existe la ruta histórica `/api/metrics` conservada para rollback
- **WHEN** la API común está configurada como destino activo
- **THEN** el cliente no envía lotes al legado ni lo usa como fallback automático, y cualquier uso de rollback conserva la segregación de origen y destino

#### Scenario: Reintento usa el mismo lote sin sondeo continuo
- **GIVEN** un lote elegible no recibió confirmación válida de la API común
- **WHEN** ocurre un evento normal de ejecución que permite reintentar
- **THEN** el cliente reusa el mismo `batchId`, aplica backoff de 5 y 30 segundos, limita el total a tres intentos y la cola a 100 lotes/7 días, sin timer permanente ni polling continuo

#### Scenario: Lote vencido o agotado
- **GIVEN** un lote expiró o agotó sus tres intentos totales
- **WHEN** se procesa la cola
- **THEN** se descarta conforme a la política documentada sin alterar el historial ni el progreso y sin crear un lote nuevo que duplique sus eventos

### Requirement: Persiste y limita el historial de manera independiente y tolerante

El historial SHALL usar la clave local versionada `multiplo_learning_history_v1` y SHALL permanecer separado de `multiplo_progression_v1`; cargar, migrar, compactar o descartar historial SHALL preservar los niveles, dominio, sonido y fallos válidos de v1.2. El detalle de cada evento educativo SHALL expirar como máximo 90 días después de la fecha de ese evento, sin usar el inicio de la sesión como sustituto. La regla aplica también a sesiones activas o largas: las preguntas resueltas vencen según `occurredAtUtc`; los datos de apertura y duración acumulada de una sesión/ronda vencen según su respectiva fecha de inicio; y los datos de cierre y resumen de una ronda vencen según su fecha de cierre; los eventos recientes dentro de una sesión antigua se conservan hasta cumplir su propio plazo. Una sesión activa puede conservar únicamente un sobre operativo acotado —estado activo, ronda actual y marcadores acotados de preguntas ya agregadas para evitar duplicados—, sin detalle educativo vencido ni fechas/duraciones antiguas de sesión o ronda. Los agregados diarios se conservan 90 días y luego se compactan en los acumulados permitidos, sujetos a límites documentados de bytes/registros. La compactación SHALL preservar contadores válidos y no duplicarlos. Ante JSON corrupto, versión desconocida, `SecurityError`, almacenamiento bloqueado o `QuotaExceededError`, el sistema SHALL continuar el juego y preservar el progreso de reglas; el historial podrá continuar solo en memoria si no puede persistirse.

#### Scenario: La migración de historial no cambia el progreso
- **GIVEN** hay progreso v1.2 válido y no existe historial local
- **WHEN** se inicia la capacidad de historial
- **THEN** se crea o inicializa su clave independiente y el progreso de niveles, dominio, sonido y errores permanece idéntico

#### Scenario: Retiene y compacta detalle de manera acotada
- **GIVEN** el detalle supera 90 días o los límites documentados de bytes/registros
- **WHEN** se compacta el historial
- **THEN** se elimina detalle vencido o más antiguo, se conservan los acumulados permitidos y el tamaño total no supera los límites definidos

#### Scenario: Expira detalle por evento dentro de una sesión larga
- **GIVEN** una sesión activa o recién cerrada comenzó hace más de 90 días y contiene preguntas o rondas de distintas fechas
- **WHEN** se compacta el historial
- **THEN** se eliminan los detalles de preguntas y rondas cuyo propio evento superó 90 días, se conservan los detalles recientes hasta que cumplan su plazo, y los contadores ya agregados no se pierden ni se duplican

#### Scenario: Conserva solo el estado mínimo de una sesión activa antigua
- **GIVEN** una sesión permanece activa después de vencer el detalle de una pregunta ya agregada
- **WHEN** se compacta el historial y vuelve a presentarse el callback de esa pregunta
- **THEN** el sistema conserva el estado necesario para continuar la ronda, descarta los datos educativos vencidos y evita agregar la misma respuesta por segunda vez

#### Scenario: Storage corrupto o bloqueado
- **GIVEN** el historial contiene JSON corrupto, una versión desconocida o el almacenamiento arroja un error
- **WHEN** se inicia o continúa una partida
- **THEN** no ocurre una excepción no controlada, el juego y su progresión siguen funcionando y el historial no corrompe `multiplo_progression_v1`

### Requirement: El historial permanece local y no depende de conectividad

El sistema SHALL escribir y consultar el historial educativo exclusivamente en el almacenamiento local del navegador. La captura, persistencia y agregación SHALL funcionar sin conexión de red una vez cargada la aplicación. Cuando exista autorización explícita y documentada de privacidad y operación, los eventos anónimos derivados del historial SHALL transmitirse únicamente a la API común `https://api.pilopia.com`; el endpoint legado `/api/metrics` SHALL conservarse solo como rollback aislado y no SHALL recibir envíos activos ni fallback automático. Los eventos de progreso destinados a #4 SHALL usar separadamente la outbox durable y el consentimiento, límites, aislamiento e idempotencia definidos por la capacidad de sincronización voluntaria; no SHALL mezclarse con las métricas anónimas de #5. La transmisión a cada destino SHALL estar deshabilitada por defecto, SHALL ser independiente de la persistencia local y SHALL no bloquear el juego, el audio, el progreso ni la consulta local.

#### Scenario: Actividad durante una desconexión
- **GIVEN** la aplicación ya está cargada y el navegador pierde conectividad
- **WHEN** se completa una pregunta o una ronda
- **THEN** el historial local se registra y el juego continúa sin intentar enviar métricas

#### Scenario: No hay transmisión en una partida normal
- **GIVEN** el jugador inicia, completa, abandona o reanuda una actividad
- **WHEN** se registra y agrega su historial
- **THEN** no se envía ninguna solicitud de red con actividad educativa

#### Scenario: No hay transmisión sin autorización
- **GIVEN** la autorización explícita de privacidad y operación no existe o la opción está deshabilitada
- **WHEN** se registra y agrega una actividad
- **THEN** los datos permanecen locales, no se crea una cola transmisible y no se envía ninguna solicitud

#### Scenario: Transmisión opcional de eventos derivados
- **GIVEN** la autorización explícita existe y la opción de envío está habilitada
- **WHEN** se genera un evento anónimo derivado o un evento de progreso autorizado para #4
- **THEN** el evento anónimo puede transmitirse únicamente a `https://api.pilopia.com`, el evento de #4 puede ir a su outbox y endpoints autorizados, ningún evento usa `/api/metrics` como destino activo y cualquier fallo deja intactos el historial, el progreso y la práctica offline

#### Scenario: Outbox de progreso separada de métricas anónimas
- **GIVEN** un perfil autorizado consiente sincronizar eventos derivados del historial y la red no está disponible
- **WHEN** se genera un evento elegible para #4
- **THEN** queda en la outbox durable aislada del perfil para `/events` o `/import`, conserva su origen y no crea ni envía un lote de métricas de #5

## ADDED Requirements

### Requirement: Deriva lotes de métricas sin alterar historial ni progreso

Los agregados de #5 SHALL reutilizar el historial local y la outbox anónima separada, conservar fecha UTC, tabla, par dirigido, primer intento, pistas, reintentos y tiempo activo, y no SHALL mezclar progreso individual, sesiones de cuenta o actividad de repaso en métricas de tabla actual. La persistencia local SHALL continuar funcionando sin red y con denominador vacío `null`.

#### Scenario: Historial y progreso permanecen independientes
- **GIVEN** se completa una ronda como invitado o dentro de un perfil autorizado
- **WHEN** se calcula un delta anónimo
- **THEN** el lote contiene solo agregados y las claves de progreso e historial permanecen separadas

#### Scenario: Repaso no cambia la tabla atribuida
- **GIVEN** una ronda incluye una pregunta de repaso
- **WHEN** se construye el delta
- **THEN** el repaso conserva su origen y no se atribuye a la tabla actual

#### Scenario: La caída de red no bloquea la ronda
- **GIVEN** la API o el mock no está disponible
- **WHEN** termina una ronda
- **THEN** audio, navegación, historial local y progreso continúan sin excepción bloqueante
