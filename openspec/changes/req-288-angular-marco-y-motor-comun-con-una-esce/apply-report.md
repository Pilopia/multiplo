# Informe local de Apply — Request 288

## Evidencia ejecutada

- `npm --prefix frontend run build` — exit 0.
- `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js` — 11/11, exit 0.
- `node --test --test-concurrency=1 tests/request-288-angular-marco-y-motor-comun-e2e.test.js` — 2/2, exit 0.
- E2E: Chromium local, servidor `127.0.0.1`, red externa bloqueada; capturas bajo `os.tmpdir()` con PID.
- Angular: `@angular/core` + aplicación standalone (`src/main.ts`, `src/app/app.component.ts`) y `ng build` servido por `frontend/server.mjs`.
- Matriz probada: ES/EN/PT, móvil estrecho y escritorio, audio activo/apagado, texto responsive, `scrollMode: content` y `none`.
- Referencia de Manzana comparada/documentada: `8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7`.

## Alcance y límites

El checkout expone solo el piloto local del cerdo 1 × 4 con datos sintéticos. No hubo Staging LAN, producción, Pages, backend, API pública, cambio de base path, workflow, despliegue ni fusión. No se crearon audios nuevos. Las rutas legado de escenas fuera del alcance se conservaron; no se retiró una ruta histórica que no fuera una duplicación autónoma demostrada del checkout Angular.

La continuación a #289/Staging LAN queda pausada hasta el visto bueno local de Silverio.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]
