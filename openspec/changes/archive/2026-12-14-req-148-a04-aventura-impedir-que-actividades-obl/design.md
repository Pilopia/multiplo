# Design

## Context

La propuesta aborda el contrato de transición descrito en `proposal.md`. La línea base ya construye planes y clasifica actividades con `optional`/`evaluable` en `js/adventure-orchestrator.js`, recupera `activityIndex` mediante `js/session-recovery.js` y tiene adaptadores específicos para producto, series, agrupaciones, patrones y memoria. Existen pruebas de regresión por Request #138–#147 y recorridos E2E con Puppeteer; el cambio debe reutilizar esas superficies y no rediseñar generadores.

## Goals / Non-Goals

**Goals:**

- Centralizar la decisión de transición en el estado visible de la actividad: obligatoria pendiente, obligatoria resuelta, reto opcional omitible o actividad no soportada.
- Hacer que cada adaptador conectado conserve su validador de familia y exponga el mismo resultado observable al orquestador.
- Evitar mutaciones de índice, evidencia, primer intento y checkpoint cuando la respuesta no es válida o el payload obligatorio no puede resolverse.
- Probar el recorrido infantil real desde `Jugar`/`Continuar`, incluyendo viewport responsive, teclado/toque donde ya exista cobertura, errores y doble avance.

**Non-Goals:**

- Cambiar la selección determinista, los generadores, las familias, los umbrales pedagógicos o el formato histórico de checkpoints.
- Convertir retos opcionales en obligatorios, añadir menú infantil, backend, API, telemetría, audio o nuevas plantillas.
- Ejecutar staging previo a PR1, desplegar, cambiar Pages/workflows o hacer llamadas a destinos públicos.

## Decisions

1. **El orquestador decide si se puede transicionar; cada familia decide qué es válido.**
   La UI y el avance no inferirán una respuesta por presencia de payload o por pulsar `Continuar`; consultarán el estado resuelto producido por el adaptador existente. Esto evita duplicar reglas matemáticas y mantiene los adaptadores de #138–#147 como fuente de validación. Se descarta una validación genérica que trate todas las tarjetas como producto.

2. **La omisión se autoriza por metadato explícito de opcionalidad.**
   `optional === true`/equivalente ya distingue oportunidades contextuales. Solo esa rama puede abandonar la actividad sin respuesta; una actividad obligatoria con plantilla desconocida entra en salida segura, no en la rama de omisión. Se descarta usar “no validable” como sinónimo de opcional porque fabricaría progreso.

3. **La salida segura no altera el ciclo.**
   Para una actividad obligatoria no soportada se muestra texto claro y una acción de volver/salir disponible en la navegación actual. Se conserva el checkpoint y no se escribe resultado, evidencia ni éxito. Si existe una ruta duplicada que avance o registre al fallar, se retira dentro de este Change después de demostrar que el guard común la sustituye; no se elimina historial ni compatibilidad.

4. **La evidencia se escribe después de validar y antes de la transición.**
   Un envío real conserva primer intento y reintentos con la idempotencia existente; la transición confirma el estado resuelto una sola vez. `Continuar`, doble clic, omisión de obligatoria y vista desconocida no son envíos de respuesta.

5. **La prueba de navegador usa controles visibles y red bloqueada.**
   Se ampliará la suite E2E local existente con fixtures sintéticos para las tres fases y una plantilla desconocida, interceptando solicitudes externas y capturando estados/capturas o clip. La preparación de `e2e-staging` será compatible con `MULTIPLO_STAGING_URL` si la suite se conecta al workflow existente, pero no se ejecutará contra el contenedor previo antes de PR1.

## Risks / Trade-offs

- [Risk] Un adaptador de una actividad conectada puede no exponer todavía un estado de resolución uniforme → Mitigation: inventariar callers y fixtures de #138–#147 en Apply, añadir primero pruebas negativas/positivas por familia y adaptar solo el contrato necesario.
- [Risk] Un plan histórico podría verse afectado por una validación nueva → Mitigation: aplicar la regla a planes nuevos/estado actual autorizado y conservar payload/versiones recuperadas según los requisitos existentes.
- [Risk] Un evento duplicado puede avanzar después de un acierto → Mitigation: fijar el resultado antes de cambiar índice, hacer la transición idempotente y comprobar doble acción en unidad y navegador.
- [Risk] La salida segura puede dejar al niño sin contexto si el mensaje es ambiguo → Mitigation: texto visible y acción de salida existente, sin bloqueo silencioso; verificar accesibilidad y viewport de 360 px.

## Migration Plan

No hay migración de datos, API ni despliegue. Apply modificará únicamente el orquestador/adaptadores y pruebas dentro del worktree; Verify ejecutará las suites locales con red externa bloqueada, preparará cualquier soporte `e2e-staging` sin exigir staging previo y registrará comandos, resultados, SHA y capturas. El rollback es revertir el commit del Change; los checkpoints y planes existentes permanecen legibles porque no cambia su esquema.
