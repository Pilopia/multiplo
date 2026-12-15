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
npm run test:req148:a04:e2e    # exit 0 — 3 tests Chromium local, red externa bloqueada
npm run test:req142:unit       # exit 0 — 5 tests B06
npm run test:req140:e2e        # exit 0 — Request #140 con B06 conectado desde Jugar/Continuar
npm run test:unit              # exit 0 — 253 tests
npm run test:e2e               # exit 0 — 67 tests, 67 pass, 0 fail; red externa bloqueada
openspec validate --changes --strict  # exit 0 — 1 change validado
git diff --check               # exit 0
```

Corrección de regresión aplicada: la entrada normal de Aventura reserva la
actividad `memoria-asociacion`, `selectMemoryCard` conserva su validación de
familia y registra el intento de pareja antes de permitir la transición, y el
E2E de Request #140 la completa mediante tarjetas visibles. La regresión amplia
queda en 67/67 después de este cambio.

El E2E local cubre entrada visible Jugar, bloqueo tras respuesta ausente/incorrecta, respuesta correcta, avance único, primer intento inmutable, doble Continuar, viewports 360 y escritorio, omisión mediante el control visible únicamente para un reto opcional, bloqueo de omisión para una actividad obligatoria, salida mediante `btn-adventure-exit` para un payload desconocido con índice/evidencia intactos y red externa bloqueada. `MULTIPLO_STAGING_URL` queda soportada por el script `test:req148:a04:e2e:staging`, pero no se ejecutó por no existir una URL autorizada en este Apply.

## Límites y revisión

No se desplegó, no se llamó a Pages ni a `https://api.pilopia.com`, no se modificaron infraestructura, Pages, DNS, proxy, base path, workflows ni repositorios externos. No se activó tratamiento real de datos infantiles. No se afirma evidencia de staging, publicación ni SHA candidato inmutable.

Revisión independiente: `NOT_VERIFIED/WAITING_CAPACITY`; Apply no sustituye Verify ni la revisión independiente requerida por el contrato.
