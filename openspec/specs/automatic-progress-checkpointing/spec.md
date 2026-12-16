# automatic-progress-checkpointing Specification

## Purpose

Proporciona continuidad local y segura para invitados y perfiles autorizados mediante checkpoints automáticos, recuperación exacta y namespaces separados, sin convertir la persistencia opcional en una cuenta obligatoria ni inventar capacidades remotas.

## Requirements

### Requirement: Guarda automáticamente cada transición confirmada
El sistema SHALL persistir automáticamente, por namespace activo, una extensión del checkpoint de sesión existente después de cada transición confirmada de actividad, respuesta, pista, fase, logro o accesorio y SHALL intentar un último guardado antes de ocultar o cerrar cuando el navegador lo permita. El sobre SHALL conservar `version` (el campo exigido por `validateSessionCheckpoint`), `namespace`, `sessionId` (equivalente a `cycleId` para este Change), `profileId`, `productId`, `terminal`, el `plan` inmutable completo fuera de `state`, y `state` con actividad, semilla, ayudas, datos actuales, estado confirmado, evidencia, operaciones pendientes e identificadores estables. `state` SHALL ser serializable y no superar 16384 bytes; una operación solo podrá quedar pendiente si corresponde a una sincronización autorizada por el contrato existente. No se crea un formato de checkpoint paralelo.

#### Scenario: Se crea un checkpoint por transición
- **GIVEN** un invitado o perfil activo confirma una respuesta y avanza de actividad
- **WHEN** la transición termina
- **THEN** se escribe un checkpoint versionado en el namespace activo con el ciclo, actividad, semilla, estado y evidencia de esa transición, sin presentar un botón de guardar

#### Scenario: Se intenta guardar antes de ocultar
- **GIVEN** existe un estado confirmado y el navegador informa que el documento será ocultado o cerrado
- **WHEN** el evento permite ejecutar trabajo de persistencia
- **THEN** el sistema intenta escribir el checkpoint más reciente y no bloquea indefinidamente la salida

### Requirement: Recupera exactamente el último estado confirmado
Al iniciar, recargar o reabrir, el sistema SHALL validar y recuperar solo el último checkpoint confirmado del namespace actual. SHALL conservar identificadores, semilla, evidencia y marcadores de operaciones ya procesadas para no duplicar resultados; una salida explícita SHALL invalidar el checkpoint de la actividad incompleta, ofrecer volver luego y no imponer castigo.

#### Scenario: Recarga continúa desde el último estado
- **GIVEN** un invitado respondió una pregunta, usó una pista y existe un checkpoint confirmado
- **WHEN** recarga o cierra y vuelve a abrir Múltiplo
- **THEN** continúa exactamente desde ese estado, conserva la evidencia una sola vez y no muestra una acción manual de guardar

#### Scenario: Salida explícita no reabre ni castiga
- **GIVEN** hay una actividad incompleta con checkpoint recuperable
- **WHEN** el jugador elige volver luego de forma explícita
- **THEN** el checkpoint se marca terminal o se limpia antes de abandonar, se ofrece continuar más tarde sin castigo y una recarga posterior no reabre esa actividad

### Requirement: Aísla invitado, perfiles y cambio de contexto
Cada checkpoint, preferencia, progresión, historial y operación pendiente SHALL pertenecer a un único namespace invitado o a un `profileId` UUID canónico validado. El sistema SHALL impedir que un perfil ausente o inválido lea, escriba, migre o borre datos de otro contexto, y SHALL descartar respuestas tardías del contexto anterior tras cambiar de perfil o cerrar sesión.

#### Scenario: Dos perfiles no mezclan progreso
- **GIVEN** el perfil A y el perfil B tienen checkpoints, preferencias e historial distintos
- **WHEN** el adulto alterna de A a B y vuelve a A
- **THEN** cada contexto recupera únicamente sus propios datos, y los datos invitados permanecen fuera de ambos perfiles

#### Scenario: Contexto inválido no abre namespace ajeno
- **GIVEN** la sesión no aporta un `profileId` UUID válido
- **WHEN** se intenta restaurar un perfil
- **THEN** no se construye una clave de perfil ni se consulta almacenamiento ajeno, y la UI permanece en invitado o selección autorizada

#### Scenario: Respuesta tardía no contamina el contexto nuevo
- **GIVEN** una lectura de A sigue pendiente
- **WHEN** el usuario cambia a B antes de recibirla
- **THEN** la respuesta de A no se muestra, persiste ni mezcla con B

### Requirement: Continúa en memoria ante fallo de almacenamiento
Ante JSON corrupto, versión desconocida, almacenamiento bloqueado o cuota agotada, el sistema SHALL conservar en memoria el estado recuperable, continuar el juego y mostrar un aviso honesto de que la persistencia puede no sobrevivir a la salida. SHALL conservar intacto el progreso válido que sí pueda leerse y no enviará datos por intentar compensar el fallo.

#### Scenario: Storage bloqueado no detiene la partida
- **GIVEN** una escritura del checkpoint falla por `SecurityError` o cuota agotada
- **WHEN** el niño confirma otra transición
- **THEN** el juego continúa con el estado en memoria, el aviso indica que no se garantiza persistencia y el progreso válido previo no se corrompe

#### Scenario: Checkpoint corrupto se ignora de forma segura
- **GIVEN** el checkpoint contiene JSON corrupto o una versión no soportada
- **WHEN** se inicia Múltiplo
- **THEN** no ocurre una excepción no controlada, no se abre un namespace incorrecto y se ofrece continuar como invitado o iniciar una actividad nueva

### Requirement: Migra datos previos de forma repetible y conservadora
La migración SHALL conservar datos previos, desbloqueos, historial, preferencias y respaldo local, ejecutarse de forma idempotente y no eliminar campos desconocidos. La migración SHALL registrar una marca o versión que evite duplicar datos y SHALL mantener el origen de cada elemento al separar invitado y perfil.

#### Scenario: Ejecutar dos veces no duplica ni destruye
- **GIVEN** existen datos locales previos, desbloqueos, historial, preferencias y un respaldo con campos desconocidos
- **WHEN** se ejecuta la migración dos veces
- **THEN** los datos conocidos y desconocidos siguen disponibles, el respaldo se conserva, no aparecen duplicados y ninguna información previa se destruye

### Requirement: Sincroniza solo con autorización y contrato soportado
El sistema SHALL guardar localmente cuando no exista autorización adulta, habilitación operativa o red disponible. Solo después de ambas autorizaciones podrá encolar operaciones soportadas en una cola offline durable, deduplicada por clave estable, con reintentos acotados y resolución de conflictos que conserve datos. SHALL no inventar descarga histórica, idempotencia de creación de sesión, rutas, garantías ni campos ausentes del contrato API.

#### Scenario: Sin autorización o red no se transmite
- **GIVEN** la sincronización no está autorizada o la red está caída
- **WHEN** el niño confirma actividades
- **THEN** el checkpoint queda local, no se envía ninguna operación remota y el juego continúa

#### Scenario: Cola autorizada deduplica y limita reintentos
- **GIVEN** un adulto autorizó la sincronización y la capacidad operativa existente está habilitada
- **WHEN** una operación soportada falla temporalmente y se vuelve a procesar
- **THEN** se reutiliza su clave estable, se hacen solo reintentos acotados y una operación equivalente no se duplica en la cola

#### Scenario: Contrato API no se amplía implícitamente
- **GIVEN** el contrato disponible no ofrece descarga histórica ni idempotencia de creación de sesión
- **WHEN** se prepara la sincronización
- **THEN** no se realizan GET históricos, no se prometen garantías de idempotencia y no se envían campos o rutas no soportados

### Requirement: Mantiene la entrada infantil y separa la superficie adulta
La experiencia SHALL conservar el juego invitado y mostrar `Jugar` o `Continuar` como acción primaria. La cuenta y la sincronización SHALL vivir en una superficie adulta separada, que no SHALL llamarse `Guardar mi progreso`; el enlace de familias, cuando se muestre, SHALL ser exactamente `https://pilopia.com/familias/`. El flujo OAuth adulto, el acceso infantil y la selección aislada de perfiles SHALL conservar las reglas de `optional-identity-and-profile-access`.

#### Scenario: Invitado continúa sin cuenta
- **GIVEN** existe historial local de un invitado
- **WHEN** inicia Múltiplo
- **THEN** `Jugar` o `Continuar` es la acción primaria, el historial se conserva y no se exige autenticación

#### Scenario: Área adulta no se presenta como guardar progreso
- **GIVEN** el jugador abre las opciones de cuenta
- **WHEN** se renderiza la superficie adulta
- **THEN** la cuenta y la sincronización aparecen separadas del juego y la superficie no usa el texto `Guardar mi progreso` como su nombre

### Requirement: Degrada de forma honesta ante errores de identidad y QA local
La continuidad SHALL conservar el estado local y ofrecer juego invitado ante red caída o respuesta 423, limpiar el contexto protegido ante 401/403 y esperar sin reintento agresivo ante 429. Las pruebas del cambio SHALL usar mocks locales, datos sintéticos y red externa bloqueada; no SHALL activar tratamiento real de datos infantiles, navegar URLs públicas, producir audio ni desplegar.

#### Scenario: Error de identidad preserva el juego local
- **GIVEN** una operación protegida devuelve 401, 403, 423, 429 o falla la red
- **WHEN** se procesa la respuesta
- **THEN** se limpia el contexto solo para 401/403, se ofrece invitado para 423/red, se muestra una espera acotada para 429 y el progreso local no se pierde

#### Scenario: QA no usa servicios públicos
- **GIVEN** se ejecuta la suite local del cambio
- **WHEN** se prueban checkpoints, recuperación, migración y sincronización
- **THEN** se usan mocks y datos sintéticos sin llamadas públicas, sin audio nuevo, sin tratamiento real infantil y sin despliegue

### Requirement: Persiste la preferencia de idioma sin mutar el progreso
El sistema SHALL persistir la preferencia manual de idioma en el namespace
activo, separada del checkpoint y sin alterar el ciclo, semilla, actividad,
estado confirmado, evidencia, evaluación, recompensas, desbloqueos o historial.
Al recargar y continuar el juego SHALL recuperar tanto el checkpoint válido como
la preferencia correspondiente al mismo invitado o perfil, sin mezclar contextos.

#### Scenario: Cambio manual conserva checkpoint y progreso
- **Dado** un cambio manual de idioma con un checkpoint y progreso local existentes
- **Cuando** se aplica el cambio, se recarga y se continúa el juego
- **Entonces** se conserva el checkpoint y la preferencia, sin alterar el progreso, la semilla, la evaluación ni las recompensas

#### Scenario: Invitado y perfiles mantienen preferencias aisladas
- **Dado** que el invitado y un perfil autorizado tienen preferencias de idioma distintas
- **Cuando** se cambia de contexto y se recupera el juego
- **Entonces** cada contexto recupera únicamente su propia preferencia y sus propios datos de progreso

### Requirement: La QA prueba checkpoints, migración y degradación local
La QA SHALL cubrir checkpoints válidos, recuperación repetida, migración de historial clásico y almacenamiento fallido usando datos sintéticos, sin crear resultados ni finalizaciones ficticias.

#### Scenario: Migrar un perfil con historial clásico
- **DADO** un perfil sintético con historial clásico válido
- **CUANDO** se migra y se recupera el checkpoint
- **ENTONCES** conserva desbloqueos y procedencia, no fabrica dominio y una segunda migración no duplica evidencia

### Requirement: Guarda y recupera el estado parcial de una interacción
El sistema SHALL incluir en el checkpoint local confirmado la identidad estable del ciclo, actividad y ejercicio, posición, intento actual, intentos ya registrados, ayudas usadas, feedback de resolución, datos parciales de la mecánica y si la actividad puede continuar. SHALL escribir después de cada interacción relevante confirmada y SHALL conservar marcadores que impidan duplicar un intento, resultado o feedback al reanudar.

#### Scenario: Recupera una agrupación parcial sin duplicar
- **DADO** una agrupación parcial con una selección confirmada, una ayuda usada y un intento registrado
- **CUANDO** el niño recarga desde el recorrido infantil
- **ENTONCES** vuelve el mismo plan, actividad, posición, estado parcial, intento y feedback, y el historial contiene una sola instancia de lo ya confirmado

#### Scenario: Cada interacción relevante actualiza el checkpoint
- **DADO** un ejercicio interactivo recuperable
- **CUANDO** el niño confirma una modificación, solicita una ayuda, registra un intento o recibe feedback de resolución
- **ENTONCES** se actualiza el checkpoint del namespace activo con el estado confirmado más reciente sin requerir una acción manual de guardar

### Requirement: Conserva snapshots antiguos compatibles sin perder progreso
El sistema SHALL reconocer snapshots antiguos que contengan un subconjunto compatible del estado, completar únicamente valores derivados seguros y preservar campos desconocidos, intentos y progreso válido. Un snapshot incompatible o corrupto SHALL quedar fuera de la recuperación activa sin borrar el snapshot ni el progreso válido de otros namespaces.

#### Scenario: Snapshot antiguo conserva lo recuperable
- **DADO** un snapshot antiguo con plan, índice, identidad de actividad e historial de intentos pero sin datos parciales nuevos
- **CUANDO** se carga el recorrido
- **ENTONCES** se recupera el estado compatible, se deja la actividad en modo continuable según los datos disponibles y no se borra ningún campo desconocido

#### Scenario: Snapshot incompatible no destruye progreso
- **DADO** un snapshot con versión no soportada y otro snapshot válido de un perfil distinto
- **CUANDO** se intenta recuperar el primero
- **ENTONCES** se inicia una actividad segura o se ofrece continuar como corresponda, se conserva el snapshot antiguo y el perfil distinto mantiene intacto su progreso
