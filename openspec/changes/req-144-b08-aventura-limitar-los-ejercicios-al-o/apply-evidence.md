# Evidencia de Apply B08

## Alcance

La implementación queda limitada a generadores locales de planes nuevos y a la
procedencia/elegibilidad de evidencia. No cambia `ADVENTURE_PLAN_VERSION`, la
recuperación v2, Pages, API, workflows, infraestructura ni despliegue.

## Comandos y resultados

- Candidato exacto verificado en este Apply: `8d26de1afaafd879709b3a549461003f2e26525a`.
- `node --test tests/request-144-b08.test.js tests/adventure-orchestration.test.js tests/request-140-b04.test.js tests/request-141-b05.test.js tests/request-142-b06.test.js tests/request-143-b07.test.js`: 37 aprobadas, 0 fallidas, salida 0.
- `node --test --test-concurrency=1 tests/request-144-b08-e2e.test.js`: 1 aprobada, 0 fallidas, salida 0.
- `node --test --test-concurrency=1 tests/request-140-b04-e2e.test.js tests/adaptive-practice-e2e.test.js`: 2 aprobadas, 0 fallidas, salida 0; confirma la corrección del fallo previo de `adaptive-practice-e2e.test.js`.
- `npm test`: se lanzó en este candidato; la ejecución excedió la ventana de captura del agente antes de producir un resumen determinista, por lo que no se usa como evidencia positiva ni se afirma su código de salida aquí.
- `openspec validate --changes req-144-b08-aventura-limitar-los-ejercicios-al-o --strict --json`: `valid: true`, salida 0.
- `git diff --check`: salida 0.

La E2E inicia la aventura por la entrada normal, comprueba la operación visible,
resuelve la respuesta, verifica responsive y bloquea solicitudes externas; no
contacta Pages, la API pública ni staging.

## Estado de Apply

`POST_PR1_E2E_PENDING`: la implementación y la evidencia local están listas para
revisión independiente; no se ha hecho despliegue manual ni se afirma publicación.

## Revisión independiente

- Solicitud: revisión independiente de los deltas, pruebas negativas/positivas,
  evidencia E2E y alcance sin infraestructura, registrada para el coordinador
  posterior a Apply sobre `8d26de1afaafd879709b3a549461003f2e26525a`.
- Estado: `NOT_VERIFIED / WAITING_CAPACITY`; este agente implementador no se
  cuenta como revisor independiente ni marca la tarea 3.3 como completa. Debe
  ejecutarse una revisión read-only por un revisor distinto sobre el SHA exacto
  del candidato.
- No existe PR creado desde este worktree ni se realizó despliegue manual.
