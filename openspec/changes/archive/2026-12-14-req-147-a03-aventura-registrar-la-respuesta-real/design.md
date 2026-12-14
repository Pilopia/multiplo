# Design

## Context

La propuesta modifica el contrato de evidencia de Aventura descrito en `proposal.md`; la spec delta define el comportamiento observable. La línea base ya tiene un `recordAdventureEvidence` idempotente por identificador, estado de primer intento en el motor de preguntas y actividades de producto validadas por `adventure-product-activity.js`. La integración debe conectar esas superficies con el evento real de respuesta sin crear un registrador paralelo. #136 es dependencia de implementación.

## Goals / Non-Goals

**Goals:**

- Derivar un registro por envío real con `cycleId`, `activityId`, `objective`, número de `attempt` y `result`.
- Hacer que el primer resultado sea inmutable aunque el segundo intento corrija la respuesta.
- Usar una clave estable por ciclo, actividad e intento para que doble clic, eventos repetidos o una transición repetida no dupliquen evidencia.
- Mantener la navegación (`Continuar`), la omisión y la apertura de vistas fuera de la ruta de registro.
- Probar la integración desde `Jugar`/`Continuar` en navegador local y demostrar ausencia de solicitudes externas.

**Non-Goals:**

- Cambiar recompensas, desbloqueos, reglas de dominio, plan de actividades o almacenamiento remoto.
- Añadir endpoints, backend, telemetría, sincronización o una nueva dependencia.
- Migrar/reclasificar historial previo o alterar sesiones históricas.
- Validar el staging anterior a PR1, desplegar o llamar a URLs públicas.

## Decisions

1. **Registrar en la confirmación de respuesta, no en la transición.** La evaluación de la opción/acción observable será la única fuente que construye el evento de evidencia; `Continuar`, `skip` y renderizado no llamarán al registrador. Esto evita confundir avance de UI con aprendizaje. La alternativa descartada es registrar al cambiar de índice, porque no distingue una respuesta enviada de navegación o doble transición.

2. **Reutilizar `recordAdventureEvidence` y ampliar el adaptador de evento.** El orquestador ya conserva `firstAttemptCorrect` y calcula acreditación desde la evidencia; el cambio pasará el contexto existente del plan y del payload, y hará explícita la clave estable del intento. La alternativa descartada es escribir directamente en `learning-history`, porque duplicaría writers y separaría el contrato de Aventura del registrador que ya usa el ciclo.

3. **Distinguir registros por intento y congelar el primer resultado.** El ID estable será determinista a partir de ciclo, actividad e intento. Un mismo ID devuelve el mismo registro lógico; un intento posterior recibe otro ID y nunca sobrescribe el resultado del primero. Si una entrada existente se rehidrata, el resultado original prevalece frente a datos tardíos del mismo envío. La alternativa descartada es una sola fila por actividad, porque perdería el fallo inicial requerido por la evidencia.

4. **Mantener la idempotencia en memoria/local, sin transporte remoto.** La deduplicación se comprobará en el estado local de la aventura y en el registrador existente; no se añadirá una garantía remota ni una llamada de red. Esto conserva la separación de sincronización voluntaria y permite probar el cambio con red bloqueada.

5. **Pruebas negativas y positivas con acciones de usuario.** La prueba negativa reproducirá el defecto antes del cambio mediante una aserción que exige que `Continuar`/omitir no agregue evidencia; la positiva recorrerá la entrada normal, hará fallo y acierto, verificará dos resultados y pulsará la acción de avance dos veces para comprobar una sola transición. No se sustituirán los clics por llamadas a funciones en E2E.

## Risks / Trade-offs

- **[Riesgo]** Un caller existente puede enviar un contexto incompleto o un ID no estable. → **Mitigación:** censar writers/callers durante Apply, validar el contrato en pruebas unitarias y bloquear el registro si falta ciclo/actividad/objetivo, sin inventar valores.
- **[Riesgo]** Un evento de interfaz duplicado puede avanzar aunque el registro sea idempotente. → **Mitigación:** mantener la barrera de actividad resuelta/avance único y verificar por índice, evidencia y traza E2E.
- **[Riesgo]** La compatibilidad con sesiones históricas podría cambiar si se aplica el adaptador indiscriminadamente. → **Mitigación:** condicionar la integración a actividades de producto soportadas y conservar payload/semántica de planes previos.
- **[Riesgo]** La prueba de navegador podría ocultar tráfico externo. → **Mitigación:** servidor local, bloqueo explícito de red externa, captura de requests y evidencia de cero llamadas públicas.

## Migration Plan

No hay migración de datos ni despliegue autorizado en este Change. Apply añadirá primero la prueba negativa/contrato, integrará el writer existente, ejecutará pruebas unitarias y E2E locales y verificará el diff. Rollback consiste en revertir el commit candidato; no se modifica un esquema durable ni se requiere limpieza remota.

## Open Questions

Ninguna: el Request fija el momento de registro, la semántica del primer intento, la deduplicación y la exclusión de recompensas/almacenamiento remoto.
