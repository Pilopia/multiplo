# Proposal

## Why

El motor actual necesita variar actividades, recursos y posiciones de respuesta sin perder la cobertura pedagógica ni la orientación matemática `a×b`. El issue #16 autoriza una generación reproducible para que una sesión nueva pueda variar su ronda, conservar la semilla y reconstruir exactamente el mismo plan local antes de que #17 añada checkpoints.

## What Changes

- Introducir un generador local, determinista y versionado de planes de actividades, alimentado por una semilla explícita no vacía, configuración e historial de entrada.
- Generar rondas de cuatro preguntas evaluables más el repaso vigente, evitando parejas repetidas cuando el catálogo lo permita y conservando la ponderación de errores, la distinción entre actividades actuales y repaso y la semántica `a×b`.
- Mantener válidas las actividades del catálogo completo de 100 pares, con tres opciones distintas y exactamente una solución correcta, además de posiciones de respuesta y recursos locales variados.
- Persistir la semilla y la versión del generador junto al plan y a cada actividad de una sesión nueva; la relectura local deberá reconstruir el mismo plan. El checkpoint de recuperación queda explícitamente para #17.
- Conservar evaluación por primer intento, estrellas, dominio, desbloqueos, modo invitado, voz/texto, fallback de audio y almacenamiento defensivo; no añadir servicios, backend, IA de ejecución, dependencias de audio ni cambios de infraestructura.
- Centralizar la generación en `js/question-engine.js` y los módulos de actividades existentes, con pruebas unitarias, navegador local y regresiones integradas en los comandos declarados.

## Capabilities

### New Capabilities

- `deterministic-activity-generation`: contratos de semilla, versión, configuración, historial, generación reproducible, variación controlada, cobertura, opciones y persistencia del plan.

### Modified Capabilities

- `question-round-engine`: la ronda conserva sus cuatro preguntas evaluables, repaso, ponderación de errores, semántica dirigida y evaluación existente al recibir actividades generadas.
- `world-catalog`: el catálogo de 100 pares se usa como fuente válida y completa para variar actividades sin habilitar mundos futuros.
- `level-progression-local-persistence`: la persistencia local conserva la identidad reproducible del plan y no altera reglas de dominio, estrellas o desbloqueos.

## Impact

- Código afectado: `js/question-engine.js`, módulos actuales de actividades y persistencia local; no se anticipa trabajo de #17, #18 o #19.
- Pruebas afectadas: nuevas fixtures y pruebas unitarias del generador, regresiones del motor/progresión y navegador local con Chromium configurado.
- Recursos: se reutilizan SVG/WAV versionados y la preparación existente de Fola; no se incorporan binarios ni servicios externos.
- Operación: validación únicamente local, sintética y sin llamadas a la API pública; no cambia Pages, base path, workflows, DNS, proxy, publicación ni otros repositorios.
