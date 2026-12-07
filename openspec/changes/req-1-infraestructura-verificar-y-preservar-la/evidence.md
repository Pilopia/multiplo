# Apply evidence — Issue #1

Fecha de ejecución: 2026-12-07. Candidato: worktree `request-1-infraestructura-verificar-y-preservar-la`, repositorio remoto configurado como `Pilopia/multiplo`, HEAD inicial `97f9b91785e247b88864c01544572fa4b3832187`.

## Alcance y preservación

- Autorización única: Issue #1. No se ejecutó ni se requirió Issue #11, ni se consultó otro repositorio o destino público. El Change activo es el único cambio OpenSpec local (`openspec list --json`: 0/15 antes de Apply).
- Orden FIFO preservado: el inventario OpenSpec mostró únicamente `req-1-infraestructura-verificar-y-preservar-la` como change activo; no se creó una dependencia paralela.
- No hay CNAME ni carpeta física `/multiplo/` en el worktree. La referencia SEO existente `https://pilopia.com/multiplo/` es contenido/configuración externa inspeccionada, no una carpeta de publicación.
- Ruta relativa de cliente: `/api/metrics` (`js/metrics-outbox.js`). Ruta declarada del Worker: `multiplo.silverman.pro/api/metrics*` (`scripts/create-metrics-production-config.mjs`, `metrics/OPERATIONS.md`). `api.pilopia.com` no aparece en la configuración inspeccionada; quedaría fuera de alcance si apareciera externamente.
- Claves protegidas: `multiplo_progression_v1`, `multiplo_learning_history_v1`, `multiplo_metrics_outbox_v1`.
- El diff de los archivos protegidos al terminar permaneció vacío: `.github/workflows/deploy.yaml`, `package.json`, `scripts/build-pages-artifact.mjs`, `manifest.webmanifest`, `docs/ASSETS.md`, código de métricas, claves de almacenamiento, CNAME/base path y estructura de repositorio.

## Configuración efectiva inspeccionada

| Área | Valores observados |
|---|---|
| Pages workflow | `push` a `main` solo para `index.html`, `manifest.webmanifest`, `css/**`, `js/**`, `assets/**`; `npm ci`, `npm run prepare:fola`, `npm run build:pages`; `upload-pages-artifact` desde `dist/pages`; deploy GitHub Pages. |
| Build | Allowlist raíz `index.html`, `manifest.webmanifest`; directorios `css`, `js`, `assets`; extensiones CSS/JS/SVG/WAV/JSON; requiere manifest Fola y 490 clips; rechaza symlinks, rutas fuera del artefacto y entradas extra. |
| Manifest | `manifest.webmanifest` inspeccionado; iconos resuelven dentro del paquete según las pruebas de manifest. |
| Recursos | SVG/WAV versionados en `assets/`; Fola se prepara en `assets/audio/fola/` y queda ignorado por Git. |
| Worker/métricas | Handler local `POST /api/metrics`; scripts de métricas usan Wrangler `--local`; no se ejecutó `--remote` ni se usaron credenciales. |

## Resultados de comandos

| Comando | Resultado |
|---|---|
| `npm ci` | **FAIL/ENV** exit 226: `EROFS` al operar sobre `node_modules/.bin`, un symlink gestionado a dependencias compartidas. |
| `npm test` | PASS exit 0: 110 tests, 77 passed, 33 skipped, 0 failed. Incluye fixtures negativos Fola, fallback audio/storage, progresión, historial y outbox mockeada. |
| `npm run test:e2e` | PASS exit 0: 21 passed, 0 failed; Chromium local, fallback de voz, responsive, recarga, progreso y métricas fallidas no bloqueantes cubiertos por las suites existentes. |
| `npm run build:pages` | **BLOCKED** exit 1: falta `assets/audio/fola/manifest.json`; no se creó `dist/pages`. |
| `npm run test:metrics` | **BLOCKED** exit 1 antes de Wrangler: `node_modules/.bin/wrangler` ausente después del fallo EROFS de `npm ci`. No hubo tráfico remoto. |
| `openspec validate req-1-infraestructura-verificar-y-preservar-la --strict` | PASS exit 0. |

## Fola y escenarios negativos

La caché local `.cache/multiplo-fola-v1.1.0-audios-490.zip` no existe y `assets/audio/fola/` no contiene el manifest generado. Por contrato del Change no se ejecutó `npm run prepare:fola`, evitando la descarga automática de `RELEASE_URL`. El fixture local de `tests/fola-assets.test.js` sí validó 490 IDs, 25 catálogos, hashes, rechazo de checksum alterado y rechazo de rutas de escape; no sustituye el ZIP canónico.

- `[PUBLISHED_EVIDENCE source="GitHub release silverberdi/multiplo assets-fola-v1.1.0/multiplo-fola-v1.1.0-audios-490.zip"; sha=202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929]`
- Esa evidencia es publicada y no está ligada al SHA final del candidato; por eso el escenario de preparación canónica permanece sin certificar para este candidato.

## Trazabilidad

| Escenario de `independent-publication-verification` | Evidencia Apply |
|---|---|
| Dependencias y orden; límites externos | Inventario anterior, `openspec list --json`, `git status`, referencias locales; no se consultaron destinos externos. |
| Inspección protegida y servido sin prefijo físico | Tabla anterior, hashes de preservación y diff protegido vacío; build/servido del artefacto final queda bloqueado por Fola ausente. |
| Preparación Fola / ZIP ausente-alterado | Estado BLOCKED explícito; fixtures de `tests/fola-assets.test.js` PASS para validación negativa. |
| Flujo completo, responsive, voz/fallback, recarga | `npm test` y `npm run test:e2e`, ambos exit 0; las pruebas existentes sirven el frontend local, no `dist/pages`. |
| Reglas y progreso | `npm test` PASS: tablas 1–10, dominio acumulado, primer intento, repaso, estrellas y ausencia de tabla 11. |
| Métricas interceptadas | Tests de outbox/historial mockeados PASS dentro de `npm test`; `test:metrics` no verificable por dependencia Wrangler ausente. |
| Falla audio/storage | Tests unitarios y E2E PASS con voz/sonido ausentes, storage corrupto/bloqueado y texto de fallback. |
| Evidencia local | Fixtures temporales sintéticos; no se generaron capturas ni se usaron secretos o datos infantiles. |

## Limitaciones que quedan abiertas

La ausencia del ZIP canónico, el build sin `dist/pages`, el `npm ci` EROFS y Wrangler ausente impiden certificar los escenarios candidate-specific que requieren artefacto Pages y métricas D1 local. No se corrigieron porque hacerlo requeriría descargar/sustituir el asset o alterar el entorno fuera del alcance aprobado.

## Apply reejecutado — 2026-12-07

- `npm ci`: **FAIL/ENV**, exit 226. Reproducción exacta: `EROFS` al intentar eliminar `node_modules/@playwright`; `node_modules` es un symlink gestionado hacia dependencias compartidas y no se modificó ni se reemplazó.
- `npm test`: **PASS**, exit 0; 110 tests, 77 passed, 33 skipped, 0 failed.
- `npm run test:e2e`: **PASS**, exit 0; 21 passed, 0 failed. Chromium local ejecutó los escenarios existentes de inicio, ronda, recarga, responsive, fallback de voz y métricas fallidas. El subtest de fuentes bloquea solicitudes a `fonts.googleapis.com` y `fonts.gstatic.com` antes de navegar.
- `npm run build:pages`: **BLOCKED**, exit 1; falta `assets/audio/fola/manifest.json`. No se generó ni auditó un `dist/pages` candidato.
- `npm run test:metrics`: **BLOCKED**, exit 1 antes de iniciar Wrangler; el ejecutable local `node_modules/.bin/wrangler` no existe después del fallo de instalación. El script inspeccionado usa `--local`; no se ejecutó `--remote`, no se usaron credenciales ni datos reales.
- Búsqueda de prerrequisito local: no existe `.cache/multiplo-fola-v1.1.0-audios-490.zip`, ninguna ruta local explícita equivalente ni `assets/audio/fola/`. No se ejecutó `npm run prepare:fola`, no se descargó el release y no se fabricaron/sustituyeron audios.
- `[PUBLISHED_EVIDENCE source="GitHub release silverberdi/multiplo assets-fola-v1.1.0/multiplo-fola-v1.1.0-audios-490.zip"; sha=202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929]` sigue siendo evidencia publicada, no enlazada al SHA del candidato; no certifica 2.1, 2.2 ni 3.2.
- Las tareas 2.1, 2.2, 3.1, 3.2 y 3.5 permanecen sin marcar (`[ ]`) porque falta evidencia candidate-specific determinista o un prerrequisito local válido. No se afirma Apply/Verify completo.
