# Spec Delta

## ADDED Requirements

### Requirement: Migra el progreso del catálogo sin retroceso

La migración SHALL asociar el progreso local existente con los identificadores estables de Mundo 1, ser idempotente y conservar historial, tablas desbloqueadas, modo invitado y repetición. Ningún cambio de textos visuales ni la presencia de mundos no habilitados SHALL reiniciar el perfil o retroceder un desbloqueo.

#### Scenario: Migración idempotente de progreso existente
- **GIVEN** existe progreso local válido de una versión anterior
- **WHEN** se abre la aplicación y después se recarga
- **THEN** se conservan los niveles desbloqueados, el historial y el modo invitado sin duplicar rondas ni retroceder disponibilidad

#### Scenario: Conserva un nivel desbloqueado por ID
- **GIVEN** el nivel catalogado de tabla 2 fue desbloqueado
- **WHEN** cambia el texto visual del nivel y se vuelve a abrir la aplicación en el mismo navegador
- **THEN** tabla 2 sigue disponible y sus requisitos no reaparecen como pendientes

#### Scenario: Continúa si la persistencia falla
- **GIVEN** `localStorage` está bloqueado, ausente o contiene datos inválidos
- **WHEN** se carga o guarda el progreso
- **THEN** la aplicación usa un estado de sesión seguro, permite jugar y no envía los datos a un servicio remoto

## RENAMED Requirements

- FROM: `### Requirement: Configura los cuatro niveles del MVP`
- TO: `### Requirement: Configura los diez niveles de Mundo 1`

## MODIFIED Requirements

### Requirement: Configura los diez niveles de Mundo 1

El sistema SHALL ofrecer exactamente diez niveles de Mundo 1 disponibles progresivamente, identificados por `a=1..10`, cada uno con `b=1..10`, interpretando `a×b` como `a` grupos de `b`. La tabla 1 SHALL estar disponible para un jugador nuevo; tras la tabla 10 no SHALL existir tabla 11. Los identificadores y el orden SHALL provenir del catálogo habilitado sin alterar el significado de las claves de progreso existentes.

#### Scenario: Inicio nuevo
- **GIVEN** no existe progreso válido
- **WHEN** se consulta la disponibilidad
- **THEN** solo la tabla 1 está disponible y las tablas 2–10 están bloqueadas

#### Scenario: Configuración de niveles y factores
- **GIVEN** existen las tablas disponibles de la versión ampliada
- **WHEN** se configura el contenido de cada nivel
- **THEN** corresponden a las tablas 1 a 10, sus factores van del 1 al 10 y `a×b` significa `a` grupos de `b`

#### Scenario: Tabla final
- **GIVEN** la tabla 10 está disponible
- **WHEN** termina una ronda
- **THEN** puede repetirse o practicar tablas disponibles y nunca se ofrece una tabla 11

#### Scenario: Cierre de la tabla 10
- **GIVEN** termina una ronda de la tabla 10
- **WHEN** se completa la ronda
- **THEN** se puede repetir o ir a tablas anteriores y no se ofrece una inexistente tabla 11

#### Scenario: IDs estables del catálogo
- **GIVEN** los textos visuales de un nivel cambian en una versión del catálogo
- **WHEN** se restaura el progreso local
- **THEN** la disponibilidad se resuelve por el identificador estable del nivel y no se pierde ni retrocede
