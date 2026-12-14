# B04 Apply notes

## Inventario 1.1

- `js/optional-practice.js`: generador/evaluador de prácticas locales y almacenamiento de mejor esfuerzo; ahora contiene el modelo explícito B04.
- `js/activity-catalog.js`: entrada de catálogo `sumas-repetidas`, generación determinista por plantilla y validación de payload.
- `js/app.js`: entrada normal de Aventura (`Jugar`/`Continuar`), estado visible por actividad, controles y retorno del ciclo.
- `tests/optional-practice.test.js` y `tests/request-139-grouping*.test.js`: regresión unitaria y E2E local del patrón de práctica manipulable.

El inventario fue solo lectura: no requiere ni modifica API, Pages, DNS, proxy, workflows o infraestructura.

## Evidencia Apply

## Registro 3.3/3.4

- Base Git al iniciar Apply: `09f7145f2336f50b63f7772d5d368594c4f5ce2d`.
- Digest reproducible del diff activo al registrar evidencia: `0f02bae81d1f0be1b9b269145abc5731a9d4fc739c35a48af2762f5902607671`.
- `npm run test:req140:unit` → exit 0, 5/5.
- `npm run test:req140:e2e` → exit 0, 1/1; servidor local, entrada `Jugar`/Aventura, acciones visibles y red externa bloqueada.
- `npm run test:unit` → exit 0, 238/238.
- Capturas E2E: `/tmp/request-140-b04-completar.png`, `/tmp/request-140-b04-construir.png`, `/tmp/request-140-b04-asociar.png`.
- El listener E2E aborta tipografías externas y cualquier otra URL; el caso terminó con `external=[]`. No se hicieron llamadas a Pages ni a `api.pilopia.com`, y no se desplegó.
- Scripts declarados: `test:req140:unit`, `test:req140:e2e`, `test:req140:e2e:staging`; el último acepta `MULTIPLO_STAGING_URL` sin ejecutarse en Apply.
- Trazabilidad/Gherkin: `docs/TRACEABILITY.md`, sección Request #140.
- Estado de entrega: `POST_PR1_E2E_PENDING`. La revisión independiente y Verify post-PR1 no se afirman como ejecutados por Apply.
