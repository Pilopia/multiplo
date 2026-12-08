# Proposal

## Why

La línea base puede registrar una ronda, pero no ofrece una unidad de práctica recuperable que conserve el punto exacto de una actividad ante una recarga o cierre inesperado. El issue #17, dependiente de #16, introduce continuidad local para que el niño pueda volver a jugar sin regenerar la actividad ni alterar la evaluación histórica.

## What Changes

- Introducir un orquestador local de sesiones con plan versionado, identificador estable, semilla, objetivo y fases `warming`, `practice`, `reinforcement` y `closing`.
- Persistir un checkpoint antes de cada transición confirmada y recuperarlo por namespace de invitado o perfil autorizado, sin depender de cuenta, red ni API.
- Reanudar la misma actividad, semilla, ayudas, intentos, datos actuales, repaso y tramo de tiempo monotónico después de una recarga o cierre inesperado.
- Distinguir una interrupción recuperable de un abandono explícito; registrar este último una sola vez y no contar la ronda incompleta como completada.
- Ofrecer refuerzo opcional únicamente ante evidencia local de dos errores consecutivos, sin sustituir preguntas clásicas, estrellas, dominio ni desbloqueos.
- Hacer idempotentes el cierre de ronda, sus estrellas, métricas y evidencia después de confirmar la cuarta pregunta.
- Degradar de forma segura ante checkpoint corrupto/incompatible o almacenamiento fallido: conservar historial válido, avisar y permitir nueva sesión o continuidad en memoria.
- Mantener invitado, HTML/CSS/JavaScript, voz Fola y texto, accesibilidad, recursos locales, reglas de cuatro preguntas y todas las invariantes de evaluación existentes.
- Integrar pruebas locales sintéticas de cada fase, recarga, cierre repetido, errores, pistas, perfiles, pestaña oculta, corrupción y modo offline.

## Capabilities

### New Capabilities

- `session-recovery-orchestration`: orquestación de fases, checkpoint local, reanudación, abandono explícito, refuerzo opcional y cierre idempotente de sesiones de práctica.

### Modified Capabilities

- `learning-history-local-metrics`: modificar la recuperación de una sesión/ronda activa para que lea primero el checkpoint recuperable y mantenga el estado `active`; solo una salida explícita registra abandono, sin duplicar sesión, ronda, preguntas ni métricas.
- `contextual-feedback-strategy`: integrar la fase opcional de refuerzo de #17 con el mecanismo existente tras dos errores consecutivos, conservando una única ruta de apoyo no evaluable.

## Impact

- Afectará el motor de estado de la partida, el almacenamiento local versionado y los adaptadores existentes de generación determinista, historial y progreso.
- Añadirá una frontera de checkpoint separada y estable, sin cambiar `multiplo_progression_v1`, sin backend propio y sin tráfico de red para reanudar.
- Requerirá pruebas unitarias y E2E locales con el Chromium configurado; no requiere despliegue, workflow remoto, cambios de Pages/DNS/API, nuevas dependencias ni activos de audio.
- La documentación y trazabilidad del incremento deberán distinguir recarga recuperable, abandono explícito y evaluación histórica inmutable.
