# session-recovery-orchestration Specification

## MODIFIED Requirements

### Requirement: Persiste el checkpoint antes de cada transición

El sistema SHALL confirmar y persistir, antes de publicar una transición de actividad o fase, una extensión del checkpoint de sesión existente. El sobre SHALL conservar el `plan` inmutable completo en un campo propio separado de `state`; `state` SHALL contener actividad actual, semilla, ayudas, datos actuales, evidencia, operaciones pendientes, repaso, tiempos activos monotónicos e identificadores estables sin superar 16384 bytes. SHALL conservar `version` —el campo exigido por `validateSessionCheckpoint`—, `namespace`, `sessionId` —que este Change puede exponer como `cycleId` con equivalencia uno a uno—, `profileId`, `productId` y la marca `terminal`. `profileId` SHALL ser `null` únicamente para `guest`; el `productId` SHALL corresponder al producto validado por `createCheckpointStore`. No se creará un segundo formato de checkpoint ni se perderán los marcadores que evitan duplicar resultados y evidencias.

#### Scenario: Guarda antes de avanzar
- **DADO** una transición de sesión confirmada en un namespace invitado o de perfil
- **CUANDO** la aplicación avanza a la siguiente actividad o fase
- **ENTONCES** persiste antes del avance un checkpoint compatible con `validateSessionCheckpoint`, con `version`, `namespace`, `sessionId`/`cycleId`, `profileId`, `productId`, `terminal`, el plan completo fuera de `state` y un `state` de como máximo 16384 bytes

#### Scenario: Recupera la actividad tras una recarga
- **DADO** un checkpoint con plan inmutable, semilla, ayudas y `state` válido
- **CUANDO** se recarga la aplicación
- **THEN** recupera el mismo `sessionId`/`cycleId`, plan, actividad y semilla del namespace actual, no regenera la actividad y no rehidrata un checkpoint marcado `terminal`

#### Scenario: Persiste un checkpoint invitado y un plan grande
- **DADO** una sesión invitada de tabla 10 con `profileId: null` y un plan inmutable que supera 16384 bytes
- **CUANDO** se escribe y después se lee el checkpoint del namespace `guest`
- **ENTONCES** la escritura y lectura son válidas, el plan completo se conserva fuera de `state`, `state` respeta 16384 bytes, `productId` coincide con el producto validado y ningún perfil autorizado puede descubrirlo

#### Scenario: Rechaza un checkpoint manipulado de otro contexto
- **DADO** que existe un checkpoint con `namespace`, `profileId` o `productId` distinto del contexto activo
- **CUANDO** se intenta recuperar la sesión
- **ENTONCES** se rechaza antes de rehidratar, no se muestra su estado y se conserva la sesión actual o se ofrece iniciar una nueva
