# Tasks

## 1. Inventario y preservación del alcance

- [x] 1.1 Registrar en la evidencia del Change el Issue #1, la ausencia de dependencia del Issue #11, el worktree/repositorio candidato y el orden FIFO; verificarlo con `git status --short`, inventario OpenSpec y una revisión de que no se consultan otros repositorios.
- [x] 1.2 Inspeccionar `.github/workflows/deploy.yaml`, `package.json`, `scripts/build-pages-artifact.mjs`, `manifest.webmanifest`, `docs/ASSETS.md` y referencias locales a recursos; entregar una tabla de valores efectivos, rutas, comandos, allowlist y dominios sin modificar esos archivos.
- [x] 1.3 Capturar el inventario previo de archivos protegidos, claves de almacenamiento, configuración de la ruta relativa `/api/metrics`, ruta del Worker `multiplo.silverman.pro/api/metrics*`, base path/CNAME y estructura de publicación; verificar al final con diff que no hubo cambios de DNS, proxy, redirecciones, Pages, workflow, CNAME, base path, API ni estructura de repositorios. Tratar cualquier `api.pilopia.com` observado solo como infraestructura externa fuera de alcance.

## 2. Preparación Fola y artefacto Pages

- [x] 2.1 Comprobar primero que `.cache/multiplo-fola-v1.1.0-audios-490.zip` o una ruta local explícita ya existe; si falta, registrar `BLOCKED` y no ejecutar `npm run prepare:fola` para impedir la descarga automática de `RELEASE_URL`. Si existe, preparar Fola y verificar SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`, manifiesto y 490 clips, registrando cualquier fallo real.
- [x] 2.2 Ejecutar `npm run build:pages` y auditar `dist/pages` contra la allowlist vigente de `index.html`, `manifest.webmanifest`, CSS, JS y assets; verificar exclusión de Worker/D1, SQL, tests, docs, OpenSpec, dependencias y secretos sin crear/eliminar CNAME.
- [x] 2.3 Verificar el escenario de ZIP ausente, alterado o incompleto mediante el validador existente o fixture local seguro; comprobar diagnóstico explícito y ausencia de PASS ficticio o publicación parcial, sin inventar ni sustituir audios.

## 3. QA local automatizado y navegador

- [x] 3.1 Si existe lockfile, ejecutar `npm ci` y registrar versión/resultado; antes de cada subtest E2E instalar el bloqueo de solicitudes a `fonts.googleapis.com` y `fonts.gstatic.com`; después ejecutar `npm test` y `npm run test:e2e` con el Chromium local configurado, conservando exit codes y fallos reales.
- [x] 3.2 Servir el artefacto generado `dist/pages` con un servidor estático local cuya raíz sea exactamente ese directorio y ejecutar contra su URL, no contra `process.cwd()` ni la raíz del repositorio, los checks de navegador para inicio, una ronda completa, recarga, recursos, audio/Fola, manifest, progreso precargado, responsive y ausencia de `/multiplo/` físico; mantener activo el bloqueo de `fonts.googleapis.com` y `fonts.gstatic.com` en todos los subtests, entregar evidencia observable de viewport, URL servida, navegación y estado final, y cerrar el servidor al terminar sin delegar estas comprobaciones automatizables a una persona.
- [x] 3.3 Verificar las invariantes vigentes con datos sintéticos: tablas 1–10, umbral mínimo 3/4 de tabla 1, dos de las últimas tres rondas y siete factores distintos para tablas 2–10, primer intento, repaso no calificable, estrellas 0–4, desbloqueo no regresivo y ausencia de tabla 11.
- [x] 3.4 Interceptar la red de métricas con mock local y completar una ronda; verificar que navegación, audio/texto, progreso e historial local terminan sin mensaje técnico ni acceso público.
- [x] 3.5 Si el Change alcanza métricas, inspeccionar primero los scripts para confirmar modo local y ejecutar `npm run test:metrics` únicamente sin `--remote`; verificar que no usa credenciales, destinos públicos ni datos infantiles reales.

## 4. Fallbacks, límites y evidencia final

- [x] 4.1 Simular fallo de audio y operación de almacenamiento en el navegador local; verificar texto de respaldo, continuidad del juego, conservación de claves y ausencia de migración de datos de otro origen.
- [x] 4.2 Registrar comandos, archivos, conteos, escenarios, resultados y discrepancias preexistentes en la evidencia del PR/Change; verificar que fixtures y capturas, si aplican, son locales, sintéticos y libres de secretos.
- [x] 4.3 Revisar trazabilidad escenario→prueba/evidencia para `independent-publication-verification` y RF/RNF del Issue #1; verificar que cada caso negativo tiene resultado real y que incidencias externas quedan documentadas sin intento de reparación.
- [x] 4.4 Ejecutar `openspec validate "req-1-infraestructura-verificar-y-preservar-la" --strict` y la validación local indicada por el CLI; verificar que proposal, spec, design y tasks son coherentes y que no se modificaron `openspec/specs/` ni archivos de infraestructura.
