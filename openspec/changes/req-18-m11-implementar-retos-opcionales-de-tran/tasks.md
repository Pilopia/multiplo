# Tasks

## 1. Contrato y plan reproducible del reto

- [x] 1.1 Inventariar el catálogo, generadores, writers/callers de progreso y checkpoint de sesión; registrar en el código y pruebas qué rutas se reutilizan y verificar que no se crea una ruta paralela de dominio.
- [x] 1.2 Implementar el modelo separado del reto con semilla, versión, objetivo habilitado, actividades, respuestas, ayudas y resultado; verificar con tests unitarios que datos incompletos o inválidos no alteran `multiplo_progression_v1` ni el historial clásico.
- [x] 1.3 Componer agrupación, conteo por intervalos, patrón y cálculo de operaciones usando únicamente conceptos/tablas disponibles; verificar actividad válida, variedad determinista, orientación `a×b` y ausencia de tabla 11 con fixtures sintéticos.
- [x] 1.4 Implementar serialización y recuperación local del plan/checkpoint con fallback a memoria; verificar recarga, reanudación, reinicio, salida y almacenamiento bloqueado sin llamadas remotas ni pérdida del progreso anterior.

## 2. Integración de flujo y demostración contextual

- [x] 2.1 Añadir la oferta opcional desde el cierre o estado de avance y acciones de omitir, reintentar, pedir ayuda, abandonar y volver; verificar que omitir o abandonar siempre devuelve al flujo normal sin requisito ni sanción.
- [x] 2.2 Integrar la demostración guiada del siguiente objetivo cuando exista, reutilizando representación de grupos, catálogo y guía; verificar que no se registra dominio ni desbloqueo y que tabla 10 no ofrece tabla 11.
- [x] 2.3 Mantener la evidencia del reto fuera de la ronda clásica; verificar mediante pruebas antes/después que responder, reintentar, pedir ayuda, completar, omitir o fallar no cambia estrellas 0–4, conteos, primer intento, repaso, factores, umbrales ni desbloqueos.
- [x] 2.4 Integrar texto visible, Fola/fallback, estados de error y controles semánticos de toque, clic y teclado; verificar navegación y foco accesibles cuando audio o almacenamiento fallen.
- [x] 2.5 Revisar callers y writers y retirar únicamente código duplicado demostrado como superseded por el coordinador; verificar que la ruta clásica de Aprende, ronda y recuperación permanece única y que las pruebas pasan después del retiro.

## 3. Documentación y trazabilidad

- [x] 3.1 Actualizar `docs/USER_EXPERIENCE.md`, `docs/LEARNING_MODEL.md` y `docs/DECISIONS.md` con el reto voluntario, demostración no dominante, recuperación y aislamiento; verificar que solo se documenta comportamiento implementado.
- [x] 3.2 Actualizar `docs/TRACEABILITY.md` con Request #18, requisitos/scenarios y mapeo a archivos, tests unitarios y E2E, incluyendo casos negativos, tabla 10, fallback y responsive; verificar que cada escenario del delta tiene evidencia prevista.
- [x] 3.3 Confirmar mediante inspección del diff que no cambian Pages, DNS, proxy, base path, workflows, API, otros repositorios, `silverman.pro`, dependencias no autorizadas ni destinos remotos.

## 4. Validación local y evidencia

- [x] 4.1 Cuando exista lockfile, ejecutar `npm ci`; ejecutar `npm run prepare:fola` o su ruta local explícita y verificar SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` y manifiesto de 490 clips sin sustituciones.
- [x] 4.2 Integrar tests unitarios en el script declarado y ejecutar `npm test` y `npm run test:unit`; verificar determinismo, composición, límites, recuperación, aislamiento, progresión y regresiones con exit codes y conteos reales registrados.
- [x] 4.3 Integrar tests de navegador en `npm run test:e2e` y ejecutarlos con el Chromium configurado, verificando oferta/omisión, ayuda, errores repetidos, recarga, demostración, tabla 10, texto/Fola fallback, teclado y responsive con resultados observables.
- [x] 4.4 Ejecutar `npm run build:pages` y verificar la allowlist de `dist/pages`; si el diff afecta métricas, ejecutar únicamente `npm run test:metrics` en modo local sin acceso remoto.
- [x] 4.5 Ejecutar `openspec validate --change req-18-m11-implementar-retos-opcionales-de-tran --strict` y registrar resultado real, archivos, escenarios, comandos y capturas locales aplicables; preparar el PR exclusivamente para `Pilopia/multiplo`, sin despliegue ni workflow remoto.

> Apply evidence (2026-12-08): `npm ci` in the worktree returned exit 1 with EROFS while removing the shared `node_modules/.bin`; the same lockfile/package copied to a writable `/tmp` root completed `npm ci` with exit 0 (115 packages). `npm run prepare:fola` returned exit 0 with SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`, manifest 490 clips and 25 catalogs. `npm run test:unit` returned exit 0 (76 tests, 76 pass); `npm test` returned exit 0 (206 tests, 173 pass, 33 skipped, 0 fail); `npm run test:e2e` returned exit 0 (30 pass, 0 fail); `npm run build:pages` returned exit 0 and produced only the allowlisted Pages artifact; `openspec validate req-18-m11-implementar-retos-opcionales-de-tran --type change --strict` returned valid. No published-version evidence was used.
