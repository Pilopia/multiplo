# Evidencia de Apply B08

## Alcance

La implementación queda limitada a generadores locales de planes nuevos y a la
procedencia/elegibilidad de evidencia. No cambia `ADVENTURE_PLAN_VERSION`, la
recuperación v2, Pages, API, workflows, infraestructura ni despliegue.

## Comandos y resultados

- Worktree verificado en esta recuperación: `eb2a3ffa9dd50bf0117fc6ceb0f9306b4048c12b` (SHA actual; el SHA candidato inmutable final se establecerá después de Apply).
- `node --test tests/request-144-b08.test.js tests/adventure-orchestration.test.js tests/request-140-b04.test.js tests/request-141-b05.test.js tests/request-142-b06.test.js tests/request-143-b07.test.js`: 37 aprobadas, 0 fallidas, salida 0.
- `node --test --test-concurrency=1 tests/request-144-b08-e2e.test.js`: 1 aprobada, 0 fallidas, salida 0.
- `npm test`: 444 aprobadas, 35 omitidas, 0 fallidas, salida 0. Las omitidas son escenarios condicionados por artefactos/entornos no disponibles; no se usan como evidencia positiva de B08.
- Regresión verificada: `node --test --test-concurrency=1 tests/request-140-b04-e2e.test.js tests/adaptive-practice-e2e.test.js`: 2 aprobadas, 0 fallidas, salida 0. La ejecución completa posterior también terminó con exit code 0.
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
  posterior a Apply.
- Estado: `NOT_VERIFIED / WAITING_CAPACITY`; este agente implementador no se
  cuenta como revisor independiente ni marca la tarea 3.3 como completa. Debe
  ejecutarse una revisión read-only por un revisor distinto sobre el SHA exacto
  del candidato.
- La validación estricta del Change pasa con `openspec validate --changes
  req-144-b08-aventura-limitar-los-ejercicios-al-o --strict --json` (`valid: true`).
- No existe PR creado desde este worktree ni se realizó despliegue manual.
