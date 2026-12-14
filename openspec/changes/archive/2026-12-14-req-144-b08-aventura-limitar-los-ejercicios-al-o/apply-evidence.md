# Evidencia de Apply B08

## Alcance

La implementación queda limitada a generadores locales de planes nuevos y a la
procedencia/elegibilidad de evidencia. No cambia `ADVENTURE_PLAN_VERSION`, la
recuperación v2, Pages, API, workflows, infraestructura ni despliegue.

## Comandos y resultados

- Candidato base exacto verificado en este Apply: `c2996e529af94ddd47d3c2e6481c471cc99236b5`.
- `node --test tests/request-144-b08.test.js tests/adventure-orchestration.test.js tests/request-140-b04.test.js tests/request-141-b05.test.js tests/request-142-b06.test.js tests/request-143-b07.test.js`: 37 aprobadas, 0 fallidas, salida 0.
- `node --test --test-concurrency=1 tests/request-140-b04-e2e.test.js tests/adaptive-practice-e2e.test.js`: 2 aprobadas, 0 fallidas, salida 0; confirma la corrección del fallo previo de `adaptive-practice-e2e.test.js`.
- `node --test --test-concurrency=1 tests/request-144-b08-e2e.test.js`: 1 aprobada, 0 fallidas, salida 0.
- `node --test --test-concurrency=1 tests/adaptive-practice-e2e.test.js` repetido cinco veces: 5/5 aprobadas, salida 0; no se reproduce el timeout histórico de `#btn-juego-other-form:not([hidden])`.
- `node --test tests/request-144-b08.test.js tests/request-144-b08-e2e.test.js`: 5 aprobadas, 0 fallidas, salida 0.
- `npm run test:unit`: 251 aprobadas, 0 fallidas, salida 0.
- `npm run test:e2e`: 66 aprobadas, 0 fallidas, salida 0.
- `openspec validate --changes --strict --json`: `valid: true`, salida 0.
- `git diff --check`: salida 0.

La E2E inicia la aventura por la entrada normal, comprueba la operación visible,
resuelve la respuesta, verifica responsive y bloquea solicitudes externas; no
contacta Pages, la API pública ni staging.

## Estado de Apply

`POST_PR1_E2E_PENDING`: la implementación y la evidencia local están listas para
revisión independiente; el fallo histórico de `e2e-staging` no se reproduce en
este worktree, pero no se declara staging como aprobado ni se ha hecho despliegue
manual.

## Paquete pre-PR

- Artefactos incluidos: `proposal.md`, `design.md`, ambos deltas en `specs/`,
  `tasks.md`, `inventory.md` y este registro de evidencia.
- Cobertura incluida: regresión negativa de factores ajenos, cobertura positiva
  de 100 semillas para tablas 2 y 5, determinismo, procedencia de repaso y
  recuperación profunda de sesión v2.
- Integración: E2E Chromium desde la entrada normal de Aventura, viewport móvil,
  respuesta observable, avance único y bloqueo de solicitudes externas.
- Estado: `POST_PR1_E2E_PENDING`; paquete listo para PR1 y para la ejecución
  posterior de `e2e-staging` por el flujo autorizado.
- No existe PR creado desde este worktree, no se ejecutó `e2e-staging`, y no se
  realizó despliegue manual ni llamada a Pages/API pública.
