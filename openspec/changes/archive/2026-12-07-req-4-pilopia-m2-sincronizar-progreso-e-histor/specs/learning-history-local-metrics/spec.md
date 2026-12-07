# Spec Delta

## MODIFIED Requirements

### Requirement: El historial permanece local y no depende de conectividad

El sistema SHALL escribir y consultar el historial educativo exclusivamente en el almacenamiento local del navegador. La captura, persistencia y agregación SHALL funcionar sin conexión de red una vez cargada la aplicación. Cuando exista autorización explícita y documentada de privacidad y operación, el sistema MAY transmitir eventos derivados del historial al endpoint autorizado de V3-02 o a las operaciones de progreso de #4 en `/api/v1/progress/{profileId}/multiplo/events` e `/import`; la transmisión a cada destino SHALL estar deshabilitada por defecto, SHALL ser independiente de la persistencia local y SHALL no bloquear el juego, el audio, el progreso ni la consulta local. Los eventos destinados a #4 SHALL usar la outbox durable y el consentimiento, límites, aislamiento e idempotencia definidos por la capacidad de sincronización voluntaria; no SHALL mezclarse con las métricas anónimas de #5.

#### Scenario: Actividad durante una desconexión
- **GIVEN** la aplicación ya está cargada y el navegador pierde conectividad
- **WHEN** se completa una pregunta o una ronda
- **THEN** el historial local se registra y el juego continúa sin necesitar enviar métricas

#### Scenario: No hay transmisión en una partida normal
- **GIVEN** el jugador inicia, completa, abandona o reanuda una actividad y no existe autorización explícita de privacidad y operación
- **WHEN** se registra y agrega su historial
- **THEN** no se envía ninguna solicitud de red con actividad y el historial permanece local

#### Scenario: No hay transmisión sin autorización
- **GIVEN** la autorización explícita de privacidad y operación no existe o la opción está deshabilitada
- **WHEN** se registra y agrega una actividad
- **THEN** los datos permanecen locales, no se crea una cola transmisible y no se envía ninguna solicitud

#### Scenario: Transmisión opcional de eventos derivados
- **GIVEN** la autorización explícita existe y la opción de envío está habilitada
- **WHEN** se genera un evento derivado o agregado del historial
- **THEN** puede transmitirse al endpoint autorizado de V3-02 o, cuando el perfil autorizado y el consentimiento de #4 correspondan, a `/api/v1/progress/{profileId}/multiplo/events` o `/import`, sin identificadores personales del niño, y cualquier fallo deja intactos el historial, el progreso y la práctica offline

#### Scenario: Outbox de progreso separada de métricas anónimas
- **GIVEN** un perfil autorizado consiente sincronizar eventos derivados del historial y la red no está disponible
- **WHEN** se genera un evento elegible para #4
- **THEN** queda en la outbox durable aislada del perfil para `/events` o `/import`, conserva su origen y no crea ni envía un lote de métricas de #5
