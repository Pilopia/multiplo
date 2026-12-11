# Apply evidence — Request #53 / AI-02

## Censo de línea base (1.1)

| Área | Writers/callers encontrados | Claves/contrato conservado | Delta de este Change |
|---|---|---|---|
| Ronda fija | `js/question-engine.js` genera el plan clásico; `js/app.js` lo renderiza y `advanceRound()` lo cierra | `ACTIVITY_PLAN_STORAGE_KEY`, `firstAttemptCorrect`, historial clásico | Se conserva el motor para compatibilidad y la ruta de checkpoint usa plan de aventura v2 |
| Progresión | `js/progression.js` carga/guarda `multiplo_progression_v1`; `closeRoundProgression()` escribe estrellas/desbloqueos | tablas 1–10, `highestUnlockedLevel`, procedencia clásica | La evidencia AI-02 queda separada en `adventure-orchestrator.js`; no se convierte estrella en dominio |
| Historial | `js/learning-history.js` inicia/cierra sesiones y registra preguntas | `multiplo_learning_history_v1`, `source: actual/repaso` | Se conserva sin fabricar oportunidades; la evidencia de aventura tiene ID idempotente |
| Checkpoint | `js/session-recovery.js` llama a `createCheckpointStore()` de `js/progress-sync.js` | única clave `multiplo_checkpoint_v1_*`, namespace/profile/producto, `state` <= 16384 bytes | El mismo almacén acepta el sobre v2; v1 se lee/migra de forma pura y `reinforcement` pasa a `practice` |
| Retos/apoyo | `js/optional-transition-challenges.js`, `js/contextual-feedback.js`, `js/adaptive-practice.js` | reto opcional, ayuda y reintento sin castigo | El plan marca `contextual-challenge` como opcional; el apoyo permanece en `practice` |
| Localización/audio | `js/fola-adventure-text.js`, `js/fola-catalog.js`, `js/star-guide.js` | claves `adv_*`, `audio_id`, texto visible y fallback | Se reutilizan claves existentes; no se añaden locales, MP3, TTS ni llamadas públicas |

Este censo se verificó con `rg` sobre `js/`, `tests/` e `index.html` antes de implementar. No se modificó infraestructura, Pages, DNS, proxy, base path, workflows, backend ni otros repositorios.

## Evidencia ejecutada en Apply

- `node --test tests/adventure-orchestration.test.js tests/adventure-orchestration-e2e.test.js` — exit 0; 2/2 browser tests.
- `npm run test:unit` — exit 0; 100/100 tests.
- `npm test` — exit 0; 235 tests, 201 pass, 34 skips explícitos.
- `npm run test:e2e` — exit 0; 35/35 tests, 77.7 s, `--test-concurrency=1`, servidores locales y red externa bloqueada por los tests.
- La corrección del finding de timeout está en la ruta infantil: el recorrido `Jugar/Continuar` ahora tiene una superficie E2E propia y no depende de esperar el cierre de la bienvenida para demostrar continuidad.
- No se usa evidencia publicada; no existe `[PUBLISHED_EVIDENCE ...]` aplicable al candidato.

La revisión independiente, SHA candidato inmutable y PR pertenecen a Verify/orquestación posterior; este archivo no los certifica.
