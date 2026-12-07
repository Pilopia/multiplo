# anonymous-metrics-common-api Specification

## Purpose

Define el contrato aislado, anónimo e idempotente del cliente para enviar métricas agregadas de Múltiplo a la API común sin identificar jugadores ni contar dos veces un lote.

## Requirements

### Requirement: Construye y valida el DTO anónimo canónico

El sistema SHALL producir un lote UTF-8 de como máximo 4096 bytes con exactamente `schemaVersion: 1`, `batchId` UUIDv4, `date` UTC `YYYY-MM-DD`, `table` entre 1 y 10, `roundsStarted`, `roundsCompleted`, `roundsAbandoned`, `questionsAnswered`, `firstAttemptCorrect`, `questionsWithHints`, `additionalAttempts`, `practiceSeconds` y `operations`. Cada operación SHALL contener únicamente `b`, `questionsAnswered` y `firstAttemptCorrect`; no SHALL incluir campos personales, de sesión, dispositivo, red o campos extra.

#### Scenario: DTO válido conserva agregados y operaciones
- **GIVEN** un periodo contiene cuatro preguntas y tres aciertos de primer intento distribuidos en un par dirigido
- **WHEN** se prepara el lote
- **THEN** el lote conserva los contadores `4/3`, la fecha UTC y las operaciones sin campos adicionales

#### Scenario: DTO inválido se rechaza antes de la red
- **GIVEN** un lote tiene UUID no v4, fecha futura, contador fuera de rango, operación duplicada o suma de operaciones superior al total
- **WHEN** se valida el lote
- **THEN** se rechaza localmente y no se ejecuta ninguna solicitud de red

#### Scenario: Denominador vacío no inventa precisión
- **GIVEN** no existen preguntas respondidas en una fecha y tabla
- **WHEN** se deriva el agregado
- **THEN** el denominador vacío se representa como `null` y no como cero por ciento

### Requirement: Envía únicamente al destino común con identidad efímera aislada

Cuando el envío esté habilitado por configuración autorizada, el sistema SHALL usar únicamente `POST https://api.pilopia.com/api/v1/analytics/multiplo/deltas` y un bearer obtenido por `POST /api/v1/auth/guest` con `credentials: 'omit'`; SHALL conservarlo solo en memoria, no enviar ni aceptar cookies y no mezclarlo con identidades infantil/adulta, progreso o outbox de #4. Las pruebas SHALL inyectar un mock local y nunca contactar la API pública, Worker o D1 reales. Si no puede garantizarse el aislamiento, SHALL suspender el envío y conservar el juego local.

#### Scenario: Envío deshabilitado no crea backlog
- **GIVEN** la opción de métricas está deshabilitada
- **WHEN** termina una ronda
- **THEN** el juego conserva el historial local, no crea un lote transmisible y no hace solicitudes

#### Scenario: Bearer anónimo no altera una cuenta activa
- **GIVEN** existe una sesión de cuenta activa
- **WHEN** se obtiene una credencial anónima para métricas
- **THEN** las cookies y el contexto de la cuenta permanecen intactos y el bearer solo vive en memoria

#### Scenario: El mock local es el único destino verificable
- **GIVEN** una prueba de contrato de ingesta
- **WHEN** se drena la outbox
- **THEN** la prueba usa solo el mock local, sin fallback al endpoint legado ni tráfico público

### Requirement: Deduplica lotes y limita reintentos

El sistema SHALL eliminar un lote únicamente ante `202` con `accepted: true`; un `duplicate: true` SHALL contar como aceptación única. Ante red, 5xx o 429 SHALL conservar el mismo `batchId`, usar backoff de 5 y 30 segundos y permitir como máximo tres intentos totales, conservando la cola hasta siete días y como máximo 100 lotes. Ante 409 o validación permanente SHALL detener el reenvío indefinido; ante 403 o 423 SHALL pausar o deshabilitar el envío y no crear nuevos lotes transmisibles.

#### Scenario: ACK duplicado elimina una sola entrega
- **GIVEN** el mock responde `202`, `accepted:true` y `duplicate:true`
- **WHEN** se procesa el lote
- **THEN** se elimina de la cola y sus agregados se contabilizan una sola vez

#### Scenario: Error recuperable conserva identidad
- **GIVEN** un lote pendiente recibe red, 503 o 429
- **WHEN** se programa el siguiente intento
- **THEN** conserva el mismo `batchId`, respeta el backoff y no supera tres intentos

#### Scenario: Error terminal pausa la transmisión
- **GIVEN** un lote pendiente recibe 403, 423, 409 o una validación permanente
- **WHEN** se procesa la respuesta
- **THEN** no se reenvía indefinidamente, se pausa cuando corresponde y no se convierte actividad deshabilitada en backlog nuevo

### Requirement: Coordina pestañas y conserva la atribución UTC

La cola SHALL usar transacciones IndexedDB para coordinar dos pestañas y restaurar el cursor sin duplicar `batchId`. Cada evento SHALL atribuirse una sola vez a su fecha UTC de ocurrencia, incluso al cruzar medianoche; el progreso individual SHALL permanecer fuera de los lotes.

#### Scenario: Dos pestañas no duplican un lote
- **GIVEN** dos pestañas drenan la misma cola y una restablece el cursor
- **WHEN** ambas intentan enviar
- **THEN** ningún `batchId` se duplica y solo una entrega queda contabilizada

#### Scenario: Cruce de medianoche mantiene fechas
- **GIVEN** cuatro preguntas y tres aciertos ocurren alrededor de medianoche UTC
- **WHEN** se agregan y envían los eventos
- **THEN** cada evento aparece una sola vez en su fecha UTC correspondiente y el progreso no se mezcla

### Requirement: Conserva entregas inciertas separadas por destino

Los lotes cuya entrega sea incierta SHALL conservar su origen y destino, no SHALL reenviarse automáticamente a la API común al cambiar la configuración y SHALL permanecer disponibles para rollback sin doble envío.

#### Scenario: Cambio de destino no reenvía incertidumbre
- **GIVEN** existe un lote antiguo con entrega incierta en el destino legado
- **WHEN** se configura la API común
- **THEN** el lote antiguo permanece segregado y no se reenvía automáticamente al destino nuevo
