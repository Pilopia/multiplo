# optional-progress-synchronization Specification

## Purpose

Permite respaldar voluntariamente el progreso e historial de un perfil autorizado en la API común, preservando el juego local, el namespace invitado y los datos originales ante fallos, conflictos o importaciones parciales.

## Requirements

### Requirement: Sincroniza un resumen versionado de progreso

El cliente SHALL usar `GET` y `PUT` en `/api/v1/progress/{profileId}/multiplo` con bearer del perfil autorizado. `GET` SHALL devolver `null` o `{playerId,productId,version,contentVersion,rulesVersion,domainStatus,summary}`. `PUT` SHALL aceptar `{contentVersion,rulesVersion,summary,domainStatus,expectedVersion}`, exigir `expectedVersion` y usar `0` cuando no exista versión. `version` y `expectedVersion` SHALL ser enteros mayores o iguales a 0; `contentVersion` y `rulesVersion` SHALL ser strings estables no vacíos. `summary` SHALL ser JSON UTF-8 de hasta 16384 bytes; `domainStatus` SHALL limitarse a `sin evaluar`, `provisional`, `en descubrimiento`, `en desarrollo`, `comprendido` o `consolidado`, usando `sin evaluar` por defecto y sin certificar el dominio.

#### Scenario: Lee un resumen inexistente y publica con versión cero
- **GIVEN** un perfil autorizado no tiene resumen remoto
- **WHEN** el cliente lee y el adulto confirma publicar el resumen local válido
- **THEN** interpreta `GET` como `null`, envía `expectedVersion: 0` y conserva el resumen local si la escritura no tiene éxito

#### Scenario: Rechaza resumen o estado fuera de contrato
- **GIVEN** un resumen supera 16384 bytes, tiene una versión vacía o un `domainStatus` no permitido
- **WHEN** se prepara la solicitud
- **THEN** no se envía, se conserva el estado local y se muestra un error corregible

### Requirement: Migra historial sin duplicar y conserva su origen

El cliente SHALL reutilizar el historial y la progresión locales, preservar primer intento, tabla actual/repaso, pistas y fechas UTC, y crear un mapeo estable entre cada evento detallado y el UUID de perfil destino. El namespace invitado y cada UUID de perfil SHALL permanecer separados. Los datos antiguos que solo sean agregados SHALL conservarse localmente y representarse solo como resumen autorizado; nunca SHALL fabricar intentos, fechas o eventos desde totales.

#### Scenario: Migra un invitado a un perfil sin mezclar namespaces
- **GIVEN** existe historial local de invitado y el adulto selecciona explícitamente un perfil UUID
- **WHEN** prepara una importación autorizada
- **THEN** conserva intacto el historial invitado, asigna un mapeo estable al perfil y no lee ni escribe el historial de otro perfil

#### Scenario: Conserva agregados sin inventar detalle
- **GIVEN** el origen solo contiene un total agregado sin eventos detallados
- **WHEN** se prepara el resumen remoto
- **THEN** conserva el total local como resumen y no inventa intentos, fechas ni eventos

### Requirement: Envía eventos privados con idempotencia y consentimiento

Para un perfil autorizado, `POST /api/v1/progress/{profileId}/multiplo/events` SHALL usar `{idempotencyKey,eventType,evidenceVersion,payload,sessionId?}`. `POST .../import` SHALL usar `{events,consent:true}` y cada importación SHALL contener como máximo 100 eventos y 524288 bytes UTF-8 totales, troceándose en lotes que respeten ambos límites. La clave SHALL generarse antes de encolar, ser estable, de 8–128 caracteres y usar solo `[A-Za-z0-9_:.~-]`; nunca SHALL reutilizarse para contenido diferente. `eventType` SHALL limitarse a `session_started`, `session_finished`, `abandoned`, `attempt`, `hint`, `checkpoint`, `transfer` y `retention`. `evidenceVersion` SHALL ser no vacío; `payload` SHALL ser un objeto de hasta 16384 bytes, sin `name`, `fullName`, `text`, `freeText`, `email` ni identificadores personales anidados. Un `attempt` SHALL incluir `activity`, `competency` o `first_attempt`. `educationalActivityAt` solo aparecerá como ISO UTC fiable y `educationalActivityConfidence` solo como `certain` o `uncertain`. Eventos de invitado SHALL requerir importación explícita.

#### Scenario: Encola un evento válido una sola vez
- **GIVEN** un evento detallado de un perfil contiene evidencia válida
- **WHEN** se añade a la cola
- **THEN** se crea antes de enviar una clave estable, se conserva el mismo contenido para reintentos y se omite cualquier dato personal prohibido

#### Scenario: Bloquea invitado sin importación
- **GIVEN** una práctica pertenece al namespace invitado
- **WHEN** un proceso intenta enviarla por `POST /events`
- **THEN** no transmite el evento y lo conserva localmente hasta una importación explícitamente consentida

#### Scenario: Trocea una importación grande
- **GIVEN** una importación contiene más de 100 eventos o supera 524288 bytes UTF-8
- **WHEN** se prepara el envío
- **THEN** se divide en lotes de como máximo 100 eventos y 524288 bytes totales, sin enviar un lote que exceda esos límites

### Requirement: Importa con origen conservado y confirmación separada

La importación SHALL requerir `consent:true`. La confirmación de eliminar el origen local SHALL ser una acción separada; el origen SHALL conservarse por defecto y solo podrá eliminarse después de confirmación explícita y respuesta exitosa. La acción Importar de la superficie adulta SHALL invocar la operación de importación existente únicamente cuando haya consentimiento adulto explícito y un único perfil autorizado seleccionado. Mientras la solicitud esté en curso, la acción SHALL quedar deshabilitada y activaciones adicionales SHALL producir una sola solicitud. La interfaz SHALL mostrar un estado en curso y el resultado real de éxito o error. Un error de API o de red SHALL conservar el progreso local, la cola y los rechazados, y SHALL NOT marcar los datos como sincronizados.

#### Scenario: Importación parcial no pierde el origen
- **GIVEN** una importación contiene eventos aceptados, duplicados y rechazados
- **WHEN** la API responde parcialmente
- **THEN** aceptados y duplicados salen de la cola, rechazados quedan para revisión y el origen local permanece hasta una confirmación posterior

#### Scenario: Segunda importación es idempotente
- **GIVEN** el mismo historial ya fue importado una vez
- **WHEN** se importa de nuevo con consentimiento
- **THEN** cada evento cuenta una sola vez y el resultado identifica los duplicados

#### Scenario: Importa una sola vez durante una solicitud en curso
- **GIVEN** existe consentimiento adulto válido, un único perfil autorizado seleccionado y datos locales importables
- **WHEN** el adulto activa Importar dos veces antes de que termine la primera solicitud
- **THEN** la interfaz realiza una sola llamada a la operación de importación, muestra el estado en curso y después muestra el resultado real de esa solicitud

#### Scenario: Sin consentimiento no realiza la llamada
- **GIVEN** hay un perfil seleccionado pero el adulto no ha confirmado el consentimiento
- **WHEN** intenta activar Importar
- **THEN** no se llama a la API, el progreso local permanece intacto y se muestra que falta consentimiento

#### Scenario: Fallo remoto conserva los datos locales
- **GIVEN** existe consentimiento válido y la operación de importación falla por HTTP o red
- **WHEN** termina el intento de importar
- **THEN** se muestra un error, los datos no se marcan como sincronizados y el progreso, la cola y los rechazados locales permanecen disponibles

### Requirement: Procesa resultados y cola durable sin reintentos infinitos

`POST /events` SHALL devolver `{id,duplicate,version}` y `POST /import` SHALL devolver `{imported,duplicates,rejected,events:[{id,idempotencyKey,status,duplicate,version,error?}]}`. `status` SHALL limitarse a `imported`, `duplicate` o `rejected`. La cola durable SHALL estar aislada por namespace y limitarse a un máximo de 100 registros y 524288 bytes por namespace. Cada registro SHALL conservar como máximo 3 intentos, con backoff de 1 minuto, 5 minutos y 30 minutos; no SHALL existir polling continuo ni reintentos después del tercer intento. Los registros `pending` y `rejected` SHALL caducar a los 90 días desde `occurredAtUtc` o, si no existe, desde `enqueuedAtUtc`, y su descarte SHALL preservar progresión e historial local.

#### Scenario: Reintenta un fallo transitorio sin duplicar
- **GIVEN** la red falla después de encolar un evento
- **WHEN** vuelve a estar disponible dentro del límite de reintentos
- **THEN** reutiliza la misma clave, conserva la práctica offline y no crea un segundo evento lógico

### Requirement: Conserva conflictos y exige decisión explícita

Ante `409` del resumen, el cliente SHALL conservar las versiones local y remota sin sobrescribir, releer y reconciliar únicamente eventos locales pendientes mediante respuestas de ingesta/import y el resumen remoto por versión. SHALL mantener visible el conflicto y permitir conservar local o adoptar remoto mediante confirmación explícita sin eliminar historial. Para publicar local SHALL usar solo el `expectedVersion` recién leído por decisión explícita; nunca SHALL reintentar a ciegas, descargar eventos históricos, sumar snapshots ni afirmar reconstrucción íntegra.

#### Scenario: Conflicto de resumen visible
- **GIVEN** el servidor responde `409` con una versión distinta
- **WHEN** termina la sincronización
- **THEN** conserva ambas versiones, muestra el conflicto y no publica ni sobrescribe automáticamente ningún estado

#### Scenario: Descarta resumen de otro contexto
- **GIVEN** el resumen remoto contiene `playerId` o `productId` distinto del perfil y producto activos
- **WHEN** el cliente recibe la respuesta
- **THEN** descarta la respuesta sin aplicarla al progreso, conserva el estado local y muestra un error de contexto

### Requirement: Aplica autorización, privacidad y aislamiento de contexto

Ante `403` o revocación SHALL suspender envíos hasta nueva autorización confirmada. Ante `423` SHALL detener lectura y escritura y no transmitir eventos nuevos. Ante cambio de perfil, las respuestas atrasadas SHALL descartarse si pertenecen a una generación anterior. Producción SHALL apuntar a `https://api.pilopia.com` y WSS del mismo hostname cuando aplique; pruebas SHALL inyectar un endpoint local separado sin puerto 8100 obligatorio, secretos de servicio, navegación pública ni solicitudes reales.

#### Scenario: Revocación detiene transmisión
- **GIVEN** una operación protegida recibe `403` o la autorización se revoca
- **WHEN** la cola intenta continuar
- **THEN** suspende envíos, conserva los eventos localmente y espera una autorización confirmada sin reintento agresivo

#### Scenario: Respuesta atrasada no contamina otro perfil
- **GIVEN** una importación del perfil A está pendiente y el adulto cambia al perfil B
- **WHEN** llega la respuesta de A
- **THEN** se ignora para B y no modifica su resumen, historial, cola ni interfaz

### Requirement: Mantiene reglas educativas y práctica local

La sincronización SHALL ser opcional y no bloquear el juego offline, el audio, el fallback textual ni la persistencia local. SHALL conservar tabla 1 `>=3/4`, dominio de tablas 2–10 basado en las dos últimas tres rondas calificadas y siete factores `b`, repaso excluido, estrellas 0–4, desbloqueos no regresivos y ausencia de tabla 11. No SHALL añadir backend propio, framework pesado, IA en runtime ni nuevos servicios de audio.

#### Scenario: API inaccesible no bloquea la ronda
- **GIVEN** el perfil está autorizado localmente pero la red falla
- **WHEN** el niño practica y termina una ronda
- **THEN** la ronda, sus reglas, voz o texto y datos locales funcionan, y el evento queda aislado para sincronización posterior

### Requirement: Sincroniza y recupera el checkpoint de sesión

Para un perfil autorizado, el cliente SHALL conservar y sincronizar un checkpoint acotado de la sesión mediante las operaciones contractuales de `sessions`, `resume` y `checkpoint`. La operación de reanudación SHALL usar `GET /api/v1/progress/{profileId}/{productId}/sessions/resume`, con `profileId` y `productId` en la ruta y sin un `sessionId` en la ruta; cualquier parámetro adicional y la forma de la respuesta SHALL corresponder al OpenAPI vigente fijado para el entorno. El checkpoint SHALL conservar el estado necesario para continuar la sesión y SHALL quedar asociado al perfil, producto y sesión activa seleccionados. Ante una recarga o reanudación explícita, el cliente SHALL poder recuperar un checkpoint válido del contexto activo; un checkpoint ausente, inválido, revocado o de otro contexto SHALL rechazarse sin alterar el progreso local. La práctica offline SHALL continuar y conservar el checkpoint local si la red falla. El cliente SHALL NOT inventar idempotencia contractual de `POST /sessions`, versionado de `PATCH checkpoint`, descarga íntegra de eventos ni reconstrucción histórica.

#### Scenario: Sincroniza el checkpoint autorizado
- **GIVEN** existe una sesión activa de un perfil autorizado y un checkpoint local válido
- **WHEN** el adulto confirma la sincronización y el transporte contractual está disponible
- **THEN** el cliente envía el checkpoint mediante la operación contractual correspondiente, conserva la copia local y no mezcla el estado con otro perfil

#### Scenario: Recupera el checkpoint del contexto activo
- **GIVEN** existe un checkpoint remoto válido para el mismo perfil, producto y sesión seleccionados
- **WHEN** el adulto solicita reanudar después de una recarga
- **THEN** el cliente recupera ese checkpoint y permite continuar desde su estado guardado sin alterar el historial o progreso de otro contexto

#### Scenario: Red caída conserva el checkpoint local
- **GIVEN** la sesión activa tiene un checkpoint local y el transporte no está disponible
- **WHEN** se intenta sincronizar o reanudar
- **THEN** la práctica continúa con el checkpoint local, queda pendiente para sincronización posterior y no se realizan reintentos agresivos

#### Scenario: Rechaza un checkpoint incompatible
- **GIVEN** el checkpoint recibido está ausente, inválido, revocado o pertenece a otro perfil, producto o sesión
- **WHEN** el cliente intenta aplicarlo
- **THEN** lo rechaza, conserva el estado local válido y muestra un estado corregible sin inventar una operación de sesión o una versión de checkpoint

#### Scenario: Emite la ruta canónica de reanudación
- **GIVEN** un transporte de pruebas exige la operación de reanudación definida por el contrato vigente
- **WHEN** un perfil autorizado solicita reanudación remota
- **THEN** el cliente emite exactamente `GET /api/v1/progress/{profileId}/{productId}/sessions/resume`, sin `sessionId` en la ruta, e interpreta la respuesta conforme al OpenAPI fijado

#### Scenario: Error remoto conserva el checkpoint local
- **GIVEN** la reanudación remota responde con ausencia de sesión, error HTTP o error de red
- **WHEN** el cliente intenta reanudar
- **THEN** no borra el checkpoint local, no lo reemplaza con una respuesta inválida y no activa sincronización sin consentimiento
