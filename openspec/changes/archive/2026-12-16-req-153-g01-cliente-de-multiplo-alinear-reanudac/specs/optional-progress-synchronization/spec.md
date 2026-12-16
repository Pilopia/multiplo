# Spec Delta

## MODIFIED Requirements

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
