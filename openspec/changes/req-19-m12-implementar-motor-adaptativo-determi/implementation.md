# Evidencia de Apply — M12 adaptación determinista

## Integración

- `js/question-engine.js`: conserva la generación M09, añade un plan adaptativo por actividad futura y consume el mismo `support.consecutiveErrors` que produce `contextual-feedback.js`.
- `js/adaptive-practice.js`: frontera pura para normalización, snapshot, selección versionada y registro local opcional.
- `js/app.js`: pasa el namespace/almacenamiento contextual existente, presenta el apoyo opcional y consume una sola oferta de refuerzo.
- `js/session-recovery.js` y `js/learning-history.js`: permanecen como propietarios de checkpoint e historial evaluable; no se les añade una segunda detección ni eventos inventados.
- `js/progression.js`: no se modifica; estrellas, dominio, desbloqueos y tablas 1–10 permanecen fuera del plan adaptativo.

No se modificaron Pages, workflows, infraestructura, métricas, otros repositorios ni endpoints. No se añadió backend, dashboard, cuenta obligatoria, dependencia nueva ni tráfico de pruebas no local.

## Evidencia local

- Unitarias M12 y regresión focalizada: `npm run test:unit` — 82 PASS, 0 FAIL.
- Navegador M12 y regresión focalizada: `node --test --test-concurrency=1 tests/adaptive-practice-e2e.test.js tests/request-15-feedback-e2e.test.js` — 3 PASS, 0 FAIL.
- Suite completa: `npm test` — 180 PASS, 33 SKIP, 0 FAIL, exit 0.
- Fola: `npm run prepare:fola` — 490 clips, SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`.
- Pages: `npm run build:pages` — allowlist local creada y las pruebas de publicación pasan.
- `npm ci`: no verificable en este worktree por `EROFS` en `node_modules/.bin`; no se interpreta como PASS.

## Trazabilidad

Los escenarios de `deterministic-adaptive-practice/spec.md` quedan cubiertos por `tests/adaptive-practice.test.js`, `tests/adaptive-practice-e2e.test.js` y las regresiones existentes de `tests/request-15-feedback-e2e.test.js`, `tests/question-engine.test.js`, `tests/progression.test.js` y `tests/session-recovery-e2e.test.js`.

El motor no muestra ni persiste etiquetas de capacidad; la configuración marca `pendingSchoolEvaluation`. Las señales transfer/retention ausentes permanecen `null`, la velocidad se descarta, el refuerzo se registra fuera de evaluación y el juego continúa con fallback de memoria/texto ante storage/audio no disponible.
