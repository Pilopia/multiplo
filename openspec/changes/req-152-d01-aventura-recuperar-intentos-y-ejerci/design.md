# Design

## Context

La propuesta amplía el checkpoint local ya usado por `createCheckpointStore` y la recuperación de sesiones; la agrupación y el orquestador ya producen estados parciales, intentos, ayudas y feedback. El cambio debe preservar el almacén y namespace existentes, el límite de `state`, la separación invitado/perfil y la compatibilidad de snapshots. Véase `proposal.md` para la motivación y las deltas para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Definir un único sobre versionado con estado de actividad parcial serializable y con identificadores estables.
- Persistir únicamente transiciones/interacciones confirmadas y rehidratar solo el último estado confirmado.
- Hacer idempotentes la reanudación y las confirmaciones ya procesadas.
- Migrar snapshots antiguos de forma repetible y conservadora, sin eliminar datos desconocidos.
- Verificar el recorrido infantil real con recarga de Chromium y pruebas unitarias de aislamiento, migración y duplicación.

**Non-Goals:**

- Sincronización remota, outbox, cambios de API, autenticación o superficie adulta.
- Nuevo formato paralelo, nuevo almacén, botón Guardar, recuperación desde una URL pública o despliegue.
- Cambiar reglas pedagógicas, puntuación, estrellas, catálogo o semántica matemática de la agrupación.

## Decisions

1. **Extender el checkpoint existente y no crear otro almacén.** El plan completo permanece fuera de `state`; el estado parcial se limita y valida con el límite existente. Esto evita dos fuentes de verdad y conserva la compatibilidad de #147/#148. Un almacén paralelo se rechaza porque permitiría divergencia y mezcla durante la migración.

2. **Persistir un snapshot confirmado tras cada evento relevante.** La mecánica emite un estado serializable junto con una clave estable de ciclo/actividad/intento/operación. El controlador escribe después de confirmar la interacción; la lectura solo acepta el namespace y contexto actuales. Debouncing puede agrupar escrituras contiguas sin omitir el último estado confirmado, pero nunca retrasar una transición necesaria.

3. **Separar identidad, estado operativo y evidencia.** El sobre conserva ciclo, actividad y plan inmutable; `state` contiene posición, datos parciales, intento, ayudas, feedback, confirmaciones y `continuable`. La evidencia ya registrada mantiene su procedencia y se deduplica por clave estable, en lugar de deduplicar por contenido mutable.

4. **Migración conservadora y tolerante.** Un lector normaliza snapshots v1/anteriores al contrato actual solo cuando el contexto es válido, conserva campos desconocidos y escribe el resultado de forma idempotente. Si no puede validar, conserva el original y degrada a memoria/nueva actividad; nunca borra el snapshot ni fabrica un resultado. Se rechaza una API remota porque este Change es local.

5. **Reanudación desde la entrada infantil.** La UI decide entre Jugar/Continuar con el indicador existente y rehidrata mediante el orquestador; las pruebas accionan controles visibles y recarga real, sin llamar funciones internas para simular acciones del niño. La mecánica mantiene su motor y sus controles equivalentes.

6. **Retiro limitado.** No se retira ningún almacén o ruta durante la planificación. En Apply se eliminará únicamente cualquier escritura de salida que duplique el checkpoint nuevo, si el censo demuestra que queda sustituida; se conservarán las rutas de compatibilidad y los datos históricos.

## Risks / Trade-offs

- **[Riesgo]** El estado parcial puede superar el límite de almacenamiento. → Validar tamaño antes de escribir, conservar el último checkpoint válido y continuar en memoria con aviso honesto.
- **[Riesgo]** Un evento tardío de un perfil contamina el contexto actual. → Capturar generación/namespace al iniciar la operación y descartar respuestas cuyo contexto ya no sea activo.
- **[Riesgo]** La migración de snapshots históricos puede ser ambigua. → Mapear solo campos conocidos y seguros, conservar el original, no inventar resultados y probar dos ejecuciones consecutivas.
- **[Riesgo]** La recarga puede reemitir un intento ya procesado. → Usar claves estables y marcadores de confirmación antes de registrar evidencia; probar recarga entre confirmación y renderizado.
- **[Riesgo]** La prueba E2E puede ocultar fallos si usa APIs internas. → Navegar desde Inicio, usar Chromium local, recargar la página y verificar DOM/estado visible con red externa bloqueada.

## Migration Plan

1. Inventariar lectores y escritores actuales de checkpoints, plan, intentos, ayudas y feedback; añadir pruebas negativas que reproduzcan pérdida o mezcla.
2. Implementar la extensión compatible y la migración idempotente en el store/controlador, manteniendo el fallback en memoria.
3. Conectar el orquestador y la tarjeta de agrupación a eventos confirmados, verificar deduplicación y retiro solo de escrituras duplicadas demostradas.
4. Ejecutar unitarias, contrato y E2E local; registrar comandos, SHA y resultados. Preparar soporte `MULTIPLO_STAGING_URL` si el workflow E2E existente lo requiere, sin ejecutar staging pre-PR1 ni desplegar manualmente.
5. Rollback: conservar el lector de snapshots anteriores y desactivar la nueva escritura mediante el código del candidato; no eliminar claves ni datos locales. La migración debe ser repetible al volver a intentar.

## Open Questions

No hay preguntas abiertas que cambien el contrato, el enfoque o la descomposición de tareas.
