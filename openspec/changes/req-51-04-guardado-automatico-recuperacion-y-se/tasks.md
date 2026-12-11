# Tasks

## 1. Inventario y contrato de continuidad

- [x] 1.1 Inventariar writers/callers de progresión, historial, sesión, preferencias y outbox, y mapearlos a los escenarios de `automatic-progress-checkpointing` para confirmar qué se reutiliza, modifica o retira; verificar el inventario con búsqueda reproducible y registrarlo en el PR del issue #51.
- [x] 1.2 Extender el checkpoint existente, no crear un formato paralelo: conservar `version` (no `checkpointVersion`), `namespace`, `sessionId`/`cycleId`, `profileId`, `productId`, `terminal`, `plan` fuera de `state`, `state` con límite de 16384 bytes, semilla, estado confirmado, evidencia y operaciones pendientes; verificar payload válido, inválido, versión desconocida y campos desconocidos preservados contra `validateSessionCheckpoint`.

## 2. Checkpoint automático y recuperación

- [x] 2.1 Implementar el coordinador de commit por transición confirmada y el intento de persistencia al ocultar/cerrar, sin botón de guardar; verificar los escenarios “Se crea un checkpoint por transición” y “Se intenta guardar antes de ocultar” con pruebas unitarias e integración locales.
- [x] 2.2 Integrar la recuperación del último checkpoint confirmado con actividad, semilla, evidencia y marcadores idempotentes; validar antes de rehidratar que `namespace`, `profileId` y `productId` coincidan con el contexto activo, y rechazar un checkpoint manipulado de otro contexto; verificar recarga/cierre-reapertura, aislamiento y que una respuesta, pista, resultado o evidencia no se duplique.
- [x] 2.3 Implementar salida explícita terminal/invalidación y oferta de volver luego; verificar que la recarga posterior no reabre la actividad ni aplica castigo.

## 3. Namespaces, cambio de contexto y migración

- [x] 3.1 Conectar checkpoints, preferencias, progresión, historial y pendientes a los namespaces existentes de invitado y perfil; conservar `profile:<uuid>` solo como clave de almacenamiento y validar `namespace`, `profileId` y `productId` del checkpoint contra el contexto activo antes de recuperar; verificar alternancia A/B/invitado, rechazo de `profileId` ausente o UUID inválido y checkpoint manipulado.
- [x] 3.2 Añadir generación de contexto, cancelación o descarte de respuestas tardías y limpieza visible al cambiar perfil/cerrar sesión; al recrear el orquestador conservar `onWarning` y `onInterrupt`; verificar el escenario de respuesta de generación anterior y un fallo de almacenamiento después de cambiar de perfil con una prueba asíncrona local.
- [x] 3.3 Implementar migración conservadora con respaldo, marca idempotente y preservación de campos desconocidos; verificar dos ejecuciones consecutivas sin duplicación ni pérdida de datos, desbloqueos, historial o preferencias.

## 4. Degradación de almacenamiento y sincronización

- [x] 4.1 Implementar fallback en memoria y aviso honesto para JSON corrupto, versión desconocida, `SecurityError` y `QuotaExceededError`; conservar `onWarning` y `onInterrupt` al cambiar de contexto para que el aviso y el registro de interrupción sigan disponibles en todos los namespaces; verificar que el juego continúa, que el progreso válido previo no se corrompe y que el fallo tras cambiar de perfil se comunica.
- [x] 4.2 Conectar operaciones pendientes únicamente al sincronizador existente, condicionadas a autorización adulta y habilitación operativa, con clave estable, deduplicación, reintentos acotados y conservación ante conflicto; modificar `createProgressOutbox` para pasar el UUID canónico de perfil a `sendEvent` e `importEvents` y conservar `profile:<uuid>` solo en la clave de almacenamiento; verificar flush autorizado y `importPending` con un mock que compruebe el `profileId` enviado, además de los casos sin red.
- [x] 4.3 Verificar que no se añaden GET históricos, rutas, campos ni garantías API no soportados y que una caída de red no envía datos ni bloquea la partida.

## 5. Superficie infantil y errores de identidad

- [x] 5.1 Ajustar la entrada para conservar `Jugar`/`Continuar` como acción primaria y separar cuenta/sincronización en el área adulta sin usar `Guardar mi progreso` como nombre; verificar el enlace exacto de familias y accesibilidad de los estados.
- [x] 5.2 Cubrir respuestas 401/403/423/429 y red caída con limpieza, fallback invitado y espera acotada según contrato; verificar mensajes honestos, ausencia de reintentos agresivos y conservación local.

## 6. Verificación automatizada y entrega

- [x] 6.1 Añadir/ajustar pruebas unitarias de serialización, migración, deduplicación, aislamiento y fallback, y ejecutarlas con `npm run test:unit`; registrar resultado real y cualquier limitación.
- [x] 6.2 Añadir/ajustar integración y E2E browser-automatable con mocks locales para transición, reload/cierre, cambio de perfil, storage fallido, migración repetida y red; ejecutar mediante el ejecutor configurado y `npm run test:e2e` cuando corresponda, registrando evidencia observable.
- [x] 6.3 Ejecutar regresión proporcional (`npm run test`) y comprobar que no hay llamadas públicas, producción de audio, despliegue ni cambios de infraestructura; registrar comandos, resultados, tests no ejecutados y limitaciones.
- [x] 6.4 Actualizar la trazabilidad y las specs canónicas únicamente mediante el workflow OpenSpec después de comprobar la implementación real, preparar el PR obligatorio del issue #51 y verificar que no se incluyeron #52–#61, audio, infraestructura ni datos infantiles reales.

## Apply evidence notes

- Inventory reproducible: `rg -n "validateSessionCheckpoint|checkpoint|createProgressOutbox|createLearningHistoryStore|saveProgressionState|createSessionOrchestrator|createContextController" js tests`.
- `npm run test:unit`: exit 0, 87 tests passed.
- `node --test tests/session-recovery-e2e.test.js`: exit 0; `npm run test:e2e`: exit 0, 32 tests passed with local browser/server and external requests blocked.
- Current Apply rerun: `npm run test:unit` exit 0 (87 passed); `npm run test:e2e` exit 0 (32 passed); `npm test` exit 0 (185 passed, 34 skipped, 0 failed). The publication E2E records an explicit skip when `dist/pages` is absent because the required versioned Fola package is unavailable; `npm run build:pages` remains not executable locally and is documented as blocked by the absent `assets/audio/fola/manifest.json`. No synthetic audio, public asset, deployment or external request was added.
- `openspec validate "req-51-04-guardado-automatico-recuperacion-y-se" --type change --strict --json` remains the candidate validation command; the first attempted invocation used the unsupported `--change` option and was not evidence.

## Apply closure evidence

- Canonical specs were synced with the native `openspec-sync-specs` workflow: created `openspec/specs/automatic-progress-checkpointing/spec.md` and merged the deltas into `optional-identity-and-profile-access` and `session-recovery-orchestration` without archiving this active Change.
- `openspec validate --specs --strict --json`: exit 0, 23/23 specs valid.
- Scope audit: `git diff --name-only fe5a96d..HEAD` plus the active worktree diff contains no `#52`–`#61` implementation, new audio, infrastructure, deployment, or real child data. The publication artifact remains candidate-bound and is not claimed without the immutable Fola package.

## PR preparation (informative issue reference only)

```json
{"title":"feat(request-51): automatic progress checkpointing and session recovery","body":"Addresses #51\n\n## Summary\n- Adds namespaced automatic checkpoints, exact recovery, terminal exit handling, migration, storage fallback, and authorized outbox integration.\n- Keeps guest play primary and separates adult identity/synchronization, including the exact families link.\n- Syncs the verified OpenSpec delta into canonical specifications and traceability.\n\n## Evidence\n- npm run test:unit: exit 0 (87 passed).\n- npm run test:e2e: exit 0 (32 passed).\n- npm test: exit 0 (185 passed, 34 skipped, 0 failed). Publication E2E is explicitly skipped when the immutable Fola package is unavailable, so no candidate-specific Pages artifact is claimed.\n- openspec validate --specs --strict --json: exit 0 (23/23 valid).\n- QA is local with synthetic data and mocks; no deployment, infrastructure, public calls, new audio, or real child data.\n"}
```
