# Design

## Context

Este Change añade AI-05 sobre la línea base existente de progreso local, historial y perfiles aislados. La motivación y el contrato observable están en `proposal.md` y `specs/persistent-achievements-rewards/spec.md`; el diseño debe integrarse con las transiciones confirmadas de ciclo sin cambiar el dominio matemático ni la publicación de la PWA.

## Goals / Non-Goals

**Goals:**

- Definir un catálogo declarativo, versionado y con IDs estables para cinco logros y cinco accesorios.
- Consumir eventos confirmados una sola vez por namespace y persistir un estado cosmético separado del progreso educativo y del historial.
- Hacer explícita la frontera entre estrellas históricas, estrellas cosméticas, evidencia, dominio y desbloqueos.
- Mantener recuperación tolerante ante almacenamiento inválido o no disponible, sin red ni backend propio.
- Dar una ruta de pruebas unitarias e E2E local para dos perfiles, recarga, repetición de eventos y ausencia de recompensa.

**Non-Goals:**

- No construir vestuario visual, pantalla de personalización, audio nuevo, TTS/STT, moneda, compras, ranking, rachas, expiración ni bloqueo de contenido.
- No cambiar la semántica de `a×b`, el motor de actividades, la evaluación educativa, la API común, la sincronización, métricas remotas o infraestructura.
- No migrar ni reinterpretar estrellas o evidencia histórica como dominio; solo conservar sus procedencias y exponer la separación necesaria.
- No desplegar ni usar datos infantiles reales.

## Decisions

### Estado cosmético separado y namespaced

El estado de recompensas se almacenará bajo un registro versionado propio, indexado por el namespace de perfil ya resuelto por la aplicación. Contendrá catálogo/version, logros cumplidos, recompensas otorgadas, estrellas cosméticas y claves de eventos procesados. Se elige separación por registro sobre ampliar silenciosamente el progreso o el historial porque evita que una migración cosmética altere desbloqueos, métricas o evidencia; los consumidores existentes permanecen como fuente de verdad de sus dominios.

### IDs estables y deduplicación por evento

Cada logro, accesorio y evento confirmado tendrá un ID estable. La transición será: validar evento → leer estado del namespace → comprobar logro pendiente y clave de evento → registrar otorgamiento y recompensa → persistir una sola versión. La deduplicación por clave estable se prefiere a contar ocurrencias o timestamps porque una recarga/reintento debe ser seguro y no debe premiar la repetición del mismo evento.

### Condiciones derivadas de evidencia confirmada

Las cinco condiciones se evaluarán a partir de transiciones y evidencia que ya confirma el motor de aventura; no se inferirán desde velocidad, audio, estrellas ni renderizados. Las condiciones configurables se identifican por ID y versión, pero el cambio no crea un segundo sistema de aprendizaje: el motor de recompensas consume sus eventos y conserva la procedencia.

### Compatibilidad de almacenamiento

La lectura será tolerante a ausencia, JSON inválido, versión desconocida y cuota; la escritura será atómica dentro de las capacidades locales existentes, con fallback a memoria y aviso honesto. No habrá cola remota ni reintento de red. Una migración futura deberá ser repetible y no borrar campos desconocidos.

### Prueba local determinista

Se reutilizarán los harnesses y comandos declarados en `package.json`, agregando fixtures sintéticos y pruebas de navegador solo donde el flujo observable lo requiera. Las pruebas bloquearán red externa y usarán dos perfiles con eventos repetidos, recarga y almacenamiento fallido. No se usará el inventario de audio como auditoría ni se producirán archivos multimedia.

## Risks / Trade-offs

- **[Riesgo]** Un consumidor puede confundir una estrella cosmética con una estrella histórica o evidencia. → **Mitigación:** registros, campos y pruebas separados; revisar consumidores y exigir que los eventos de recompensa no escriban métricas educativas.
- **[Riesgo]** Un evento confirmado puede llegar dos veces por recuperación o doble render. → **Mitigación:** clave estable de evento y otorgamiento transaccional dentro de la actualización local; prueba explícita de repetición.
- **[Riesgo]** Dos perfiles pueden compartir accidentalmente una clave local. → **Mitigación:** resolver namespace antes de leer/escribir y probar alternancia de perfiles con fixtures independientes.
- **[Riesgo]** El almacenamiento puede fallar en un dispositivo real. → **Mitigación:** continuar en memoria, aviso honesto y no afirmar persistencia; probar `SecurityError`, JSON corrupto y cuota.
- **[Riesgo]** La condición «cinco ciclos variados» se interpreta como nuevo dominio educativo. → **Mitigación:** tratarla como hito cosmético de aventura, con variedad definida por eventos del orquestador y sin desbloquear contenido.

## Migration Plan

1. Implementar el registro versionado de recompensas y su catálogo sin modificar las claves históricas.
2. Conectar únicamente los eventos confirmados del ciclo y preservar estados previos desconocidos.
3. Ejecutar pruebas unitarias, integración y E2E local con datos sintéticos y red bloqueada.
4. Si la persistencia cosmética falla, retirar la escritura/lectura del nuevo registro y mantener el juego y el progreso existente; no se requiere migración remota ni rollback de infraestructura.

## Open Questions

No quedan preguntas abiertas que cambien el contrato, el enfoque o el desglose de tareas.
