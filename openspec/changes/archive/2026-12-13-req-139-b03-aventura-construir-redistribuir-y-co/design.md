# Design

## Context

La línea base ya tiene el motor local `js/agrupaciones.js` con estado, suma repetida, orientación, límites y controles `+/-`, además de la catalogación y planificación de Aventura en `js/activity-catalog.js`, `js/adventure-orchestrator.js` y `js/app.js`. La actividad actual de agrupaciones se presenta como práctica separada; la tarjeta de Aventura ya tiene renderizadores especializados para otras familias y conserva actividades no evaluables separadas del dominio.

Este Change sigue AI-03 y AI-06 de `docs/ADVENTURE_EXPERIENCE.md`: reutiliza la convención dirigida `a×b = a grupos de b`, recursos locales y QA de navegador con red bloqueada. El contrato completo está en los tres delta specs de este cambio.

## Goals / Non-Goals

**Goals:**

- Representar las tres variantes con un payload común que identifique variante, objetivo, estado inicial y solución.
- Reusar las reglas matemáticas y controles existentes, extendiéndolos solo donde haga falta para redistribuir/trasladar y completar.
- Integrar la tarjeta en la selección contextual de entrenamiento, conservando omisión, procedencia y separación de progreso.
- Probar generación, validación, controles, entrada normal de Aventura y regresiones de invitado/responsive.

**Non-Goals:**

- No crear un motor paralelo, catálogo infantil obligatorio, backend, API, sincronización ni telemetría nueva.
- No cambiar la semántica de factores, la evaluación de preguntas, las estrellas, desbloqueos, almacenamiento de perfiles ni la publicación.
- No convertir la actividad manipulable en evidencia de dominio ni exigir arrastre, voz, audio nuevo o datos reales.

## Decisions

1. **Payload discriminado por variante.** Cada actividad usará un identificador estable de variante (`construir`, `redistribuir` o `completar`) y mantendrá `a`, `b`, `product`, grupos iniciales/posiciones y solución. Esto permite validar y renderizar sin inferir el modo desde textos. Se descarta crear tres módulos independientes porque duplicaría reglas y haría inconsistente la igualdad.

2. **Motor de igualdad único con operaciones explícitas.** La validación calculará cantidades reales de grupos y comparará estructura y orientación con el objetivo; el total será informativo, no suficiente. Construir usará añadir/quitar, redistribuir usará traslado o ajuste conservando el total, y completar editará solo posiciones vacías. Se descarta aceptar por suma total porque contradice H-PED-03.

3. **Adaptador de tarjeta dentro del render de Aventura.** La tarjeta se resolverá por la familia/variante del payload actual y devolverá un resultado local con procedencia manipulable al orquestador. El catálogo y los controles de la tarjeta tendrán eventos y foco separados. Se descarta abrir la práctica existente como navegación externa porque no satisface la entrada normal de Aventura ni la separación observada en H-UX-04.

4. **Selección determinista y protección contra estado resuelto.** La variante y el estado inicial se derivarán de la semilla/versionado existente; un validador común rechazará una instancia que ya satisfaga su solución y generará otra usando la misma secuencia determinista. No se añadirá aleatoriedad global ni dependencia remota.

5. **Evidencia local no evaluable.** El resultado se etiquetará con tipo/procedencia de práctica manipulable y no llamará a las rutas de aciertos, dominio, estrellas o desbloqueos. Así se conserva la separación de `adventure-continuous-orchestration` y se evita contaminar historial clásico.

6. **QA real proporcional.** La prueba negativa debe demostrar que 1,2,3 con total seis falla antes de corregir a 2,2,2; la positiva debe demostrar aceptación. La E2E navegará desde `Jugar`/`Continuar`, actuará mediante controles visibles de navegador y verificará estados iniciales, corrección, omisión y regreso. Capturas locales se producirán durante Apply/Verify; no se usarán llamadas directas a funciones para sustituir acciones del niño.

## Risks / Trade-offs

- **[Riesgo]** La redistribución puede cambiar accidentalmente el total. → Mantener un total fijo en el estado de esa variante y validar que cada traslado conserve la suma.
- **[Riesgo]** El render de Aventura puede confundirse con la vista de catálogo existente. → Usar un contrato de payload/variante explícito, IDs de tarjeta separados y pruebas de navegación/foco.
- **[Riesgo]** Una actividad generada comienza resuelta por una semilla límite. → Validar estado inicial antes de exponerla y regenerar determinísticamente.
- **[Riesgo]** La práctica se contabiliza como resultado educativo. → Marcar procedencia manipulable y añadir una aserción negativa de progreso en unidad y E2E.
- **[Riesgo]** El flujo local quede frágil en tamaños estrechos o sin audio. → Cubrir 360 px, teclado/toque y fallback textual con los recursos ya versionados.

## Migration Plan

No hay migración de datos, API ni despliegue. Durante Apply se añadirá compatibilidad de lectura para actividades existentes y se conservarán las rutas actuales de práctica; la nueva variante solo se emitirá para planes nuevos. Si la implementación falla, se retira el selector/adaptador nuevo y se conserva el motor existente, sin modificar checkpoints ni progreso. La verificación pre-PR1 será local; `e2e-staging` quedará parametrizado para CI posterior al merge sin despliegue manual.

## Open Questions

Ninguna que cambie el contrato o el desglose: los valores concretos de semillas, tamaños visuales y selectores de prueba se fijarán en los fixtures de Apply manteniendo los estados y variantes definidos aquí.
