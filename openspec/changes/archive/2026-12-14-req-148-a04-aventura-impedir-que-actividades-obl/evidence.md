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
npm run test:req148:a04:e2e    # exit 0 — 4 tests Chromium local, red externa bloqueada
npm run test:req142:unit       # exit 0 — 5 tests B06
npm run test:req140:e2e        # exit 0 — Request #140 con B06 conectado desde Jugar/Continuar
npm run test:unit              # exit 0 — 253 tests, 253 pass, 0 fail
npm run test:e2e               # exit 0 — 67 tests, 67 pass, 0 fail; red externa bloqueada
openspec validate --changes --strict  # exit 0 — 1 change validado
git diff --check               # exit 0
```

Reejecución de recuperación contra el candidato activo `a66a16248627577fed213aabfffcfa5650472998`:

```text
npm run test:e2e               # exit 0 — 67 tests, 67 pass, 0 fail; red externa bloqueada
npm run test:req148:a04:unit   # exit 0 — 5 tests, 5 pass, 0 fail
npm run test:req148:a04:e2e    # exit 0 — 4 tests Chromium local, 4 pass, 0 fail
```

Correcciones de regresión aplicadas: los adaptadores de sumas repetidas,
patrones y agrupaciones rechazan payloads incompletos de familia conocida y
entran en salida segura; la entrada normal de Aventura ya no fuerza
`includeMemory: true`, por lo que conserva la composición previa del plan.
Patrones y memoria/asociación se registran, cuando corresponde, con
`evaluable: false`; por tanto no pueden acreditarse ni alimentar dominio,
estrellas o desbloqueos. B06 conserva el primer intento real en el estado de
la actividad y solo emite una evidencia, fuera de dominio, al completar todas
sus parejas. Request #140 conserva únicamente las ramas que realmente ejecuta
su plan B04.

Correcciones verificadas en este Apply:

```text
npm run test:req148:a04:unit  # exit 0 — 7 tests, 7 pass
npm run test:req142:unit      # exit 0 — 6 tests, 6 pass
npm run test:req142:e2e       # exit 0 — 1 test Chromium local, red externa bloqueada
npm run test:req148:a04:e2e   # exit 0 — 4 tests Chromium local, red externa bloqueada
npm run test:unit             # exit 0 — 255 tests, 255 pass, 0 fail
```

Reproducción del hallazgo de corrección contra el HEAD base del worktree `fba66690c358992021ba4b8456c76a1cf9315cff`:

```text
npm run test:e2e               # exit 0 — 67 tests, 67 pass, 0 fail; red externa bloqueada
npm run test:unit              # exit 0 — 255 tests, 255 pass, 0 fail
openspec validate req-148-a04-aventura-impedir-que-actividades-obl --type change --strict --no-interactive
                              # exit 0 — Change valid
git diff --check               # exit 0
```

El E2E local cubre entrada visible Jugar, bloqueo tras respuesta ausente/incorrecta, respuesta correcta, avance único, primer intento inmutable, doble Continuar, viewports 360 y escritorio, omisión mediante el control visible únicamente para un reto opcional, bloqueo de omisión para una actividad obligatoria, salida mediante `btn-adventure-exit` para un payload desconocido con índice/evidencia intactos y red externa bloqueada. `MULTIPLO_STAGING_URL` queda soportada por el script `test:req148:a04:e2e:staging`, pero no se ejecutó por no existir una URL autorizada en este Apply.

Artefacto de recorrido: `openspec/changes/req-148-a04-aventura-impedir-que-actividades-obl/artifacts/a04-adventure-entry.png`, generado por el E2E A04 al entrar desde `Jugar`; SHA-256 `1b77ed1cb53da4429d3ec8f9b991fd7551d4b8a665f5ce68dc3045581b711223`.

Verificación de recuperación contra el worktree activo `83bd5e3fae7c6f662d96729999e20020add11010`:

```text
npm run test:req148:a04:unit  # exit 0 — 7 tests, 7 pass, 0 fail
npm run test:req148:a04:e2e   # exit 0 — 4 tests Chromium local, 4 pass, 0 fail
npm run test:unit             # exit 0 — 255 tests, 255 pass, 0 fail
npm run test:e2e              # exit 0 — 67 tests, 67 pass, 0 fail; red externa bloqueada
openspec validate --changes --strict  # exit 0 — 1 change validado
```


## Límites y revisión

No se desplegó, no se llamó a Pages ni a `https://api.pilopia.com`, no se modificaron infraestructura, Pages, DNS, proxy, base path, workflows ni repositorios externos. No se activó tratamiento real de datos infantiles. No se afirma evidencia de staging, publicación ni SHA candidato inmutable.

Revisión independiente: `NOT_VERIFIED/WAITING_CAPACITY`; Apply no sustituye Verify ni la revisión independiente requerida por el contrato.

## Corrección de revisión — Request #140 B04

Reproducción contra el candidato activo: `npm run test:e2e` falló en Request #140 al
llegar a una actividad obligatoria de memoria/asociación en `closing`; el payload
era válido pero la actividad provenía de la selección normal del catálogo y no
incluía el marcador `interaction` reservado para la inserción explícita de B06.

Corrección: `js/app.js` reconoce memoria/asociación por familia y payload
versionado validado, independientemente de la ruta que la seleccionó. Se añadió
una regresión unitaria determinista en `tests/request-142-b06.test.js`; el E2E
existente de Request #140 cubre el avance real desde Jugar/Continuar.

```text
npm run test:req142:unit  # exit 0 — 7 tests, 7 pass
npm run test:req140:e2e   # exit 0 — 1 test Chromium local, 1 pass
npm run test:unit         # exit 0 — 255 tests, 255 pass, 0 fail
npm run test:e2e          # exit 0 — 67 tests, 67 pass, 0 fail; red externa bloqueada
openspec validate --changes --strict  # exit 0 — 1 Change validado
```

La corrección no modifica generadores, infraestructura, Pages, workflows,
dominios ni tratamiento real de datos. No se ejecutó staging ni despliegue.
