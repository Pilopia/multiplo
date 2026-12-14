# Evidencia de Apply — Request A04

## Censo y trazabilidad

Comando ejecutado:

```text
rg -n "activityIndex|recordAdventureEvidence|btn-adventure-skip|btn-adventure-next|Continuar" js/adventure-orchestrator.js js/app.js js/adventure-*-activity.js
```

Reuse: `recordAdventureEvidence`, los validadores/adaptadores existentes de producto, representación, series, patrones, agrupaciones, sumas repetidas y memoria, y `sessionRecovery.transition`/checkpoint. Modify: `js/app.js` usa el guard común para todas las familias y escribe evidencia de cada envío real. Retire: la condición duplicada de avance basada en una lista local y la omisión inferida por familia; no se retiró ningún generador ni se alteró el esquema histórico.

## Comandos y resultados

Base de trabajo inspeccionada: `36457cdd5ea6ca300d4ce7d75af373f0a568d996` (SHA candidato final aún no existe durante Apply).

```text
npm run test:req148:a04:unit   # exit 0 — 5 tests
npm run test:req148:a04:e2e    # exit 0 — 2 tests Chromium local, red externa bloqueada
npm run test:unit              # exit 0 — 253 tests
npm run test:e2e               # ejecución amplia: 66/67; detectó regresión #147 durante la primera verificación
node --test --test-concurrency=1 tests/request-147-a03-e2e.test.js tests/request-148-a04-e2e.test.js  # exit 0 tras corregir visibilidad heredada
node --test --test-concurrency=1 tests/request-148-a04-e2e.test.js  # exit 0 — 2 tests
openspec validate "req-148-a04-aventura-impedir-que-actividades-obl" --type change --strict --json  # valid: true
git diff --check               # exit 0
```

El E2E local cubre entrada visible Jugar, bloqueo tras respuesta ausente/incorrecta, respuesta correcta, avance único, primer intento inmutable, doble Continuar, viewports 360 y escritorio, red externa bloqueada y payload obligatorio desconocido con salida segura. `MULTIPLO_STAGING_URL` queda soportada por el script `test:req148:a04:e2e:staging`, pero no se ejecutó por no existir una URL autorizada en este Apply.

## Límites y revisión

No se desplegó, no se llamó a Pages ni a `https://api.pilopia.com`, no se modificaron infraestructura, Pages, DNS, proxy, base path, workflows ni repositorios externos. No se activó tratamiento real de datos infantiles. No se afirma evidencia de staging, publicación ni SHA candidato inmutable.

Revisión independiente: `NOT_VERIFIED/WAITING_CAPACITY`; Apply no sustituye Verify ni la revisión independiente requerida por el contrato.
