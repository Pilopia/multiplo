# Design

## Context

El juego actual es un frontend HTML/CSS/JS con progreso local y pruebas Node/Puppeteer. `js/progression.js` es dueño de migración, desbloqueos y persistencia; `js/question-engine.js` genera rondas; `js/aprende.js` y `js/app.js` presentan Aprende, Home y niveles. La línea base ya conserva la ronda de una demostración y cuatro preguntas, la evaluación de primer intento, el repaso y los recursos Fola/WAV. La motivación y el contrato observable están en `proposal.md` y en los deltas de `specs/`.

## Goals / Non-Goals

**Goals:**

- Tener una única definición versionada de mundos, niveles, factores y objetivos para que consumidores y pruebas usen IDs estables.
- Exponer solo Mundo 1 habilitado, con niveles 1–10, sin alterar la progresión acumulada ni las claves de almacenamiento existentes.
- Hacer explícito el filtrado de mundos no habilitados y el fallback local de UI/audio/almacenamiento.
- Mantener contratos de ronda, matemáticas, voz, invitado y publicación; cubrirlos con pruebas unitarias y navegador local.

**Non-Goals:**

- Implementar agrupaciones interactivas, minijuegos, pistas, adaptación, semillas, sesiones recuperables o cualquier otro incremento #12–#19.
- Añadir API, backend, base de datos, telemetría, cuentas, servicios externos, audio nuevo, framework o cambios de Pages/DNS/base path.
- Habilitar mundos futuros, crear rutas para ellos o modificar repositorios históricos.

## Decisions

1. **Catálogo declarativo local y versionado.** Se añadirá una estructura de datos pequeña, importable por el frontend, con `catalogVersion`, `worldId`, `enabled`, `levelId`, tabla, factores y objetivos. Los IDs no dependerán de copy ni de orden visual. Esto se elige sobre textos inline o un registro por pantalla porque permite validar cobertura y filtrar contenido sin habilitarlo.

2. **Un único filtro de habilitación antes de UI y publicación.** Los consumidores recibirán únicamente mundos habilitados; fixtures podrán cargar mundos no habilitados para probar aislamiento. Esto se elige sobre ocultar botones después de renderizar, que dejaría rutas o estados accesibles accidentalmente.

3. **Compatibilidad por identidad en la progresión.** `js/progression.js` conservará las claves y la forma de migración existentes, asociando el estado a IDs/tabla estables y aplicando `max` para desbloqueos. La migración será idempotente y mantendrá evidencia de rondas/factores; no reinterpretará respuestas antiguas. Se descarta reinicializar el estado según la versión visual del catálogo porque rompería historial y modo invitado.

4. **El motor de rondas consume configuración, no objetivos ejecutables.** `js/question-engine.js` resolverá la tabla y los factores del nivel catalogado, pero los objetivos pedagógicos permanecerán metadatos. Se conserva la separación entre catálogo, ronda y presentación para evitar adelantar #12/#13.

5. **Pruebas por capas con navegador real local.** Las pruebas unitarias cubrirán esquema, IDs, filtrado, cobertura 1–10 y migración. Las pruebas de navegador local comprobarán Home, mundos no habilitados ausentes, niveles 1–10, navegación y fallback. Se reutilizará el ejecutable Chromium y el harness existente; no se inventará una dependencia de navegador.

## Risks / Trade-offs

- **[Riesgo]** Hay pruebas y documentación históricas que describen cuatro niveles o límites anteriores. → **Mitigación:** actualizar únicamente los consumidores y pruebas afectadas por M01, conservar escenarios de regresión v1.2 y dejar evidencia de que no existe tabla 11.
- **[Riesgo]** Un catálogo futuro podría filtrarse por un caller que lo consuma directamente. → **Mitigación:** exponer una consulta habilitada como frontera de consumo, probar el fixture `enabled=false` y no construir UI/ruta desde la lista cruda.
- **[Riesgo]** Cambiar nombres visuales podría romper progreso si se usan como claves. → **Mitigación:** IDs estables, migración por identidad y pruebas de cambio de copy con desbloqueo conservado.
- **[Riesgo]** Fallos de localStorage o audio podrían bloquear una pantalla nueva. → **Mitigación:** reutilizar los fallbacks existentes y probar memoria de sesión, texto visible y navegación sin recursos externos.
- **[Riesgo]** El catálogo puede crecer hasta parecer un motor pedagógico. → **Mitigación:** mantener objetivos como metadatos y rechazar actividades ejecutables dentro de este Change.

## Migration Plan

1. Añadir el catálogo y sus validaciones sin cambiar la clave `multiplo_progression_v1`.
2. Adaptar progresión, motor de rondas y Home para consultar únicamente la vista habilitada del catálogo.
3. Ejecutar migración local idempotente con fixtures sintéticos y verificar que los desbloqueos existentes se conservan.
4. Ejecutar pruebas unitarias, navegador local, `npm run prepare:fola` y `npm run build:pages` según disponibilidad de la caché y las instrucciones del repositorio; documentar fallos reales sin sustituirlos.
5. Rollback: retirar el consumidor del catálogo y volver al último commit candidato manteniendo las claves de progreso; no se requiere migración remota ni cambio de infraestructura.

## Open Questions

No hay preguntas abiertas que cambien el contrato, el enfoque o la descomposición de tareas. La selección exacta de nombres internos de archivo y funciones queda para Apply, siempre que preserve los IDs, el filtro y los contratos especificados.
