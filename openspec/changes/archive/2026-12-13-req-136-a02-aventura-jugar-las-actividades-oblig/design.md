# Design

## Context

La tarjeta de Aventura y el estado de respuesta de #135 ya soportan una actividad de producto en el primer índice de `warming`, con payload fijado, reintento y avance protegido. A02 debe ampliar esa decisión a cualquier actividad obligatoria compatible sin convertir el adaptador en un clasificador genérico de familias. Véase `proposal.md` y las deltas de `specs/` para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Reutilizar el mismo estado y la misma tarjeta para actividades compatibles en Entrenamiento y Cierre.
- Determinar la elegibilidad exclusivamente a partir de los metadatos/payload soportados y no por posición, fase o texto visible.
- Mantener fija la instancia, proteger la transición y limpiar feedback al cambiar de actividad.
- Probar el recorrido normal de navegador y demostrar la regresión negativa de otra familia.

**Non-Goals:**

- No crear un motor paralelo, una pantalla nueva, persistencia por respuesta, nuevas pistas, audio, recompensas, dominio o API.
- No adaptar actividades de agrupaciones, series, patrones, memoria u otras familias hasta sus Changes autorizados.
- No modificar planes históricos, infraestructura, Pages, workflows, staging ni la semántica de la actividad inicial ya entregada por #135.

## Decisions

1. **Reutilizar el adaptador de #135 y ampliar su predicado de elegibilidad.** La actividad se reconocerá por la plantilla/payload de producto soportados, no por `phase === warming` ni `index === 0`. Esto evita duplicar estados y permite que el plan determine la posición.

2. **Conservar la instancia derivada del payload.** Factores, producto y alternativas se fijan al cargar la actividad. Un error solo cambia el estado y el feedback; no vuelve a generar opciones ni cambia el ejercicio que el niño está resolviendo.

3. **Mantener doble defensa de avance.** El control `Continuar` reflejará el estado acertado y el manejador verificará actividad/índice/estado antes de avanzar. Así un evento duplicado o una activación prematura no puede saltar una actividad ni registrar dos transiciones.

4. **Restablecer feedback en el límite de actividad.** Al renderizar una nueva actividad se crea el estado de feedback correspondiente a esa actividad y se limpia la región anunciable; no se reutiliza el mensaje de la tarjeta anterior.

5. **Dejar pasar ítems desconocidos.** El adaptador devolverá una decisión de no aplicación para payloads de otras familias o incompletos. La ruta existente seguirá siendo responsable de su tratamiento, evitando inventar una multiplicación o un resultado educativo.

6. **E2E desde la interfaz.** Las pruebas crearán un plan sintético mediante las superficies de prueba existentes y harán clic/teclado sobre controles visibles. No invocarán handlers para sustituir acciones del niño; el servidor será local por defecto y `MULTIPLO_STAGING_URL` será una base opcional para el flujo posterior a PR1.

## Risks / Trade-offs

- [Riesgo] Una actividad histórica comparte parte de los metadatos con producto. → Mitigar exigiendo la forma completa de payload y conservando el tratamiento cuando no sea un plan nuevo compatible.
- [Riesgo] El cambio de fase puede dejar feedback de la actividad anterior en el DOM. → Mitigar limpiando estado y región `aria-live` en cada transición y cubriéndolo en E2E.
- [Riesgo] Una respuesta tardía o evento duplicado puede saltar dos índices. → Mitigar con estado monotónico y validación del índice actual en el manejador.
- [Riesgo] La prueba negativa puede pasar aunque el adaptador no se ejecute. → Mitigar verificando familia, ausencia de UI de multiplicación y ausencia explícita del evento/acierto de producto.

## Migration Plan

No hay migración de datos ni cambios de contrato remoto. Apply ampliará el adaptador y las pruebas; Verify ejecutará unitarias, contractuales y E2E local con red bloqueada. El rollback es revertir el commit candidato y dejar intactos planes y sesiones existentes. La verificación `e2e-staging` queda como `POST_PR1_E2E_PENDING` para el SHA fusionado, sin despliegue manual.
