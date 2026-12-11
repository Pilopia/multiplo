# Design

## Context

El estado actual ya ofrece almacenamiento local de progresión/historial, identidad opcional con perfiles aislados, recuperación de sesiones y sincronización voluntaria. El issue #51 debe unir esas piezas sin cambiar la API común, la publicación ni el dominio educativo. Véase `proposal.md` para la motivación y `specs/automatic-progress-checkpointing/spec.md` para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Definir un único flujo de checkpoint confirmado y namespaced que puedan consumir actividad, historial, progresión y sincronización.
- Recuperar de forma determinista el último estado confirmado y deduplicar resultados, evidencias y operaciones pendientes.
- Mantener continuidad en memoria y avisos honestos ante fallos de `localStorage`, con migración idempotente y reversible a nivel de datos.
- Probar el recorrido real en navegador con mocks locales, incluyendo reload/cierre, cambio de perfil, cuota, corrupción, red y respuestas protegidas.

**Non-Goals:**

- Crear backend, endpoint, esquema remoto, autenticación nueva o descarga histórica no descrita por el contrato existente.
- Cambiar reglas matemáticas, fases, recompensas, audio, inventario Drive, métricas anónimas, Pages, DNS, proxy, workflows o despliegues.
- Convertir el juego invitado en una cuenta obligatoria o sincronizar sin autorización adulta y habilitación operativa.

## Decisions

1. **Extender el checkpoint de sesión existente, no crear otro formato.** El coordinador de continuidad será la única frontera que acepta transiciones confirmadas y produce el sobre compatible con `createCheckpointStore` y `validateSessionCheckpoint`: `version`, `namespace`, `sessionId` (la equivalencia de `cycleId`), `profileId`, `productId`, `terminal`, el `plan` inmutable completo fuera de `state`, y `state` con actividad, semilla, ayudas, datos actuales, evidencia y pendientes. `state` SHALL respetar el límite existente de 16384 bytes; los identificadores y marcadores idempotentes de la sesión se conservan. Se elige extender el contrato existente sobre claves independientes por módulo para evitar dos formatos incompatibles, rehidrataciones parciales y mezcla de perfiles.

2. **Commit antes de publicar el estado y recuperación por último commit.** La transición solo se considera recuperable después de persistir el checkpoint; la recuperación valida `version`, `namespace`, `profileId`, `productId`, `sessionId`, `plan`, `state`, terminalidad y marcadores antes de renderizar, y rechaza cualquier valor de `namespace`, `profileId` o `productId` que no coincida con el contexto activo. Un checkpoint terminal no se rehidrata. Se elige sobre snapshots periódicos sin confirmación, porque podrían presentar respuestas no confirmadas o repetir evidencia.

3. **Namespace derivado de identidad validada, no de texto de UI.** Invitado conserva sus claves existentes; un perfil usa únicamente el UUID canónico recibido y validado. El cambio de contexto incrementa una generación y cancela/ignora trabajo anterior. Se descarta usar nickname, email o índice de perfil porque no son identificadores estables ni autorizados.

4. **Fallback en memoria como modo explícito.** Los errores de lectura/escritura se clasifican como corrupción, bloqueo o cuota; se conserva la copia válida en memoria, se informa la limitación y no se intenta transmitir para compensar. Se descarta fallar toda la partida y también fingir que se guardó.

5. **Migración conservadora e idempotente.** La migración lee versiones conocidas, preserva campos desconocidos y marca cada transformación; escribe una copia nueva antes de retirar cualquier representación reemplazada. Si falla, conserva el origen y vuelve al lector compatible. No se hará una limpieza destructiva durante este Change.

6. **Sincronización como consumidor posterior del outbox existente.** El checkpoint puede referenciar operaciones pendientes, pero solo la capa de sincronización autorizada decide qué endpoint soportado usar, con clave estable y límites de reintento. La clave de almacenamiento puede conservar `profile:<uuid>`, pero `createProgressOutbox` SHALL pasar el UUID canónico desnudo a `sendEvent` e `importEvents`, porque ambos validan `profileId` como UUID. No se añade una ruta de recuperación remota ni se modifica el contrato API.

7. **Superficie adulta separada.** La entrada de identidad y sincronización se nombra como superficie adulta, nunca `Guardar mi progreso`; `Jugar gratis` y `Jugar`/`Continuar` permanecen disponibles para invitado. El flujo OAuth, acceso infantil, enlace de familias y aislamiento de perfiles de la capacidad canónica se conservan.

8. **QA browser-automatable en el ejecutor configurado.** Los casos de recarga, cierre/reapertura, viewport, asincronía y cambios rápidos de perfil se implementarán como pruebas E2E locales del ejecutor configurado; las decisiones humanas o pruebas físicas no se usan como sustituto de esos checks.

## Risks / Trade-offs

- **[Quota o storage no disponible]** El último checkpoint puede no sobrevivir a la salida → conservar memoria, aviso explícito y pruebas de cada excepción sin corromper la progresión válida.
- **[Interrupción durante una escritura]** Puede quedar un sobre parcial → usar versión/validación y reemplazo atómico lógico; conservar el checkpoint anterior hasta validar el nuevo.
- **[Eventos duplicados por reintentos]** Una transición puede llegar dos veces al outbox → claves estables por ciclo/operación y deduplicación antes de encolar o reintentar.
- **[Respuesta tardía de un perfil anterior]** Puede contaminar la UI → generación de contexto, AbortController cuando exista y comprobación de generación antes de leer/escribir/renderizar.
- **[Contrato remoto insuficiente]** No todos los pendientes podrán sincronizarse → conservarlos localmente con estado explícito y no inventar endpoints, campos o garantías.
- **[Compatibilidad con datos v1]** Una migración demasiado agresiva puede perder historia → migración monotónica, respaldo previo y pruebas de doble ejecución con campos desconocidos.

## Migration Plan

1. Inventariar writers/callers actuales de progresión, historial, sesión y outbox, y definir el adaptador de checkpoint sin retirar consumidores hasta que exista cobertura.
2. Leer el checkpoint de sesión existente y extenderlo conservando el `plan` fuera de `state`, el límite de 16384 bytes, `profileId`, `productId`, `sessionId`/`cycleId` y `terminal`; ejecutar migración con copia previa y marcador idempotente, sin introducir un segundo formato.
3. Conectar transiciones confirmadas y recuperación al coordinador, incluyendo invalidación por salida explícita, fallback en memoria y rechazo previo a la rehidratación de checkpoints cuyo `namespace`, `profileId` o `productId` no coincida con el contexto activo.
4. Habilitar el consumo de pendientes solo a través del sincronizador ya autorizado; mantener `profile:<uuid>` únicamente en la clave local y pasar el UUID canónico a `sendEvent`/`importEvents`, sin cambiar las rutas no soportadas.
5. Ejecutar regresiones unitarias/integración/E2E locales y verificar ausencia de llamadas públicas. Si una regresión aparece, desactivar el consumidor nuevo y volver a leer el formato anterior desde el respaldo; no se requieren migraciones remotas ni rollback de infraestructura.

## Open Questions

No quedan preguntas abiertas que cambien el contrato, el enfoque o las tareas. Los límites concretos de tamaño y backoff se fijarán desde las constantes/contratos ya existentes durante Apply y se evidenciarán en Verify, sin ampliar el alcance.
