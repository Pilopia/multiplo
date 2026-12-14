# Proposal

## Why

Request #147 corrige una discrepancia entre la respuesta observable del niño y la evidencia que conserva la Aventura: el registrador existente debe recibir cada respuesta real con su contexto completo, pero no debe interpretar `Continuar`, la omisión o la apertura de una vista como un acierto. Esto es necesario ahora porque depende de #136 y los hallazgos H-UX-03, H-PERSIST-01 y H-QA-04 afectan la trazabilidad del primer intento y la idempotencia del flujo.

## What Changes

- Integrar el registrador existente de evidencia en el evento que confirma el envío de una respuesta real.
- Registrar cada respuesta con ciclo, actividad, objetivo, intento y resultado, conservando el resultado del primer intento cuando exista un reintento.
- Hacer idempotente la doble acción sobre el mismo envío para no duplicar el registro ni el avance asociado.
- Mantener separados el fallo inicial y el acierto posterior: corregir una respuesta no la reclasifica como acierto al primer intento.
- No registrar evidencia de acierto al pulsar `Continuar`, omitir un reto o abrir una vista, y no alterar recompensas ni almacenamiento remoto.
- Añadir pruebas unitarias/contractuales y una prueba E2E negativa y positiva desde la entrada normal, con red externa bloqueada y evidencia observable del recorrido.

## Capabilities

### New Capabilities

No se introduce una capacidad independiente; se reutiliza el registrador de evidencia y la orquestación existentes.

### Modified Capabilities

- `adventure-continuous-orchestration`: precisar cuándo una actividad obligatoria registra el resultado real de cada intento, preservar el primer resultado ante reintentos y excluir acciones de navegación u omisión del registro de aciertos.

## Impact

- Afecta el flujo local de respuesta de actividades obligatorias y el registrador de evidencia ya existente, junto con sus pruebas.
- Requiere respetar el contrato de #136 y los identificadores de ciclo, actividad y objetivo disponibles en el plan actual.
- No añade API, backend, transmisión, almacenamiento remoto, recompensas ni cambios de publicación o infraestructura.
- La verificación se ejecutará localmente con datos sintéticos, Chromium/Puppeteer contra el servidor del worktree y red externa bloqueada; el soporte `MULTIPLO_STAGING_URL` solo se preparará si la prueba E2E del cambio lo necesita.
