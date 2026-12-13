# Proposal

## Why

El contrato vigente ya define recuperación de sesiones, progreso local, perfiles aislados, recompensas idempotentes y métricas separadas, pero el alcance del Request #81 necesita una comprobación reproducible de continuidad y privacidad después de la integración del predecesor #80. Sin esta QA, una recarga o interrupción podría perder checkpoints, duplicar evidencia/recompensas, mezclar perfiles o exponer datos privados sin que el flujo local lo demuestre.

## What Changes

- Añadir una matriz de QA local, determinista y con red externa bloqueada para interrupciones en cada fase, recarga, migración de historial clásico y recuperación de sesiones.
- Verificar persistencia idempotente del perfil invitado, preferencias y recompensas, manteniendo separadas la evidencia pedagógica y la cosmética.
- Verificar aislamiento entre perfiles locales y que resetear o alternar perfiles respeta únicamente los contratos existentes.
- Verificar que la instrumentación existente usa datos sintéticos y no registra voz, PII, datos infantiles reales ni evidencia privada ajena.
- Entregar comandos, semillas, trazas, resultados reales y bloqueos concretos, sin declarar realizado lo que no se haya ejecutado.
- Mantener el juego invitado, la continuidad local, el fallback de texto/audio y la ausencia de duplicación; no crear cuentas, telemetría, backend, transporte nuevo, infraestructura ni recursos editoriales remotos.

## Capabilities

### New Capabilities

- Ninguna. El alcance valida contratos existentes y entrega evidencia; no introduce una capacidad de producto nueva.

### Modified Capabilities

- `session-recovery-orchestration`: la recuperación se valida en cada fase y transición, incluida la ausencia de duplicación tras interrupción o recarga.
- `automatic-progress-checkpointing`: se añade cobertura reproducible de checkpoints, migración y fallos de persistencia sin alterar su formato o almacén.
- `persistent-achievements-rewards`: se verifica idempotencia de recompensas y separación entre progreso pedagógico y cosmético.
- `level-progression-local-persistence`: se verifica migración histórica, persistencia invitada, reset contractual y desbloqueos no regresivos.
- `learning-history-local-metrics`: se verifica que la evidencia de aprendizaje conserva procedencia y permanece separada de cosmética y métricas.
- `metrics-integration-operations`: se verifica privacidad de la instrumentación existente con datos sintéticos, sin voz, PII, datos infantiles reales ni evidencia privada ajena.
- `pedagogical-adventure-qa`: se amplía la entrega de QA del predecesor para cubrir continuidad, privacidad, resultados reproducibles y bloqueo de red.

## Impact

- Afecta los contratos de pruebas y evidencias locales y, si se descubre un defecto concreto dentro de este alcance, la implementación mínima necesaria para corregirlo.
- Reutiliza las APIs y almacenes locales existentes, los mocks sintéticos y los recursos locales; no modifica API común, publicación, Pages, DNS, workflows, infraestructura ni despliega.
- Depende de que el PR del Request #80 esté integrado; no ejecuta el issue original #56 completo, no reabre #53 ni #11 y no incorpora incrementos posteriores.
- La salida será trazable al Request #81 mediante pruebas reproducibles y un PR; cualquier bloqueo se registra explícitamente.
