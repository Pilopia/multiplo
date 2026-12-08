# Tasks

## 1. Catálogo local y contrato de datos

- [x] 1.1 Implementar el catálogo versionado de mundos y niveles con IDs estables, Mundo 1 habilitado, tablas 1–10, factores 1–10 y textos separados; verificar con pruebas unitarias la cobertura de 100 parejas y la convención `a×b = a` grupos de `b` (issue #10; `world-catalog`, escenarios de catálogo inicial y convención matemática).
- [x] 1.2 Añadir objetivos versionados de agrupaciones, sumas repetidas, conteo, conteo por intervalos, patrones y series como metadatos no ejecutables; verificar que no crean actividades ni rutas de #12/#13.
- [x] 1.3 Implementar la consulta de mundos habilitados y un fixture local con un mundo futuro `enabled=false`; verificar que queda fuera de la lista de UI/publicación y no altera Mundo 1.

## 2. Integración de progresión y rondas

- [x] 2.1 Integrar el catálogo con `js/progression.js` y conservar las claves de progreso local, asociando desbloqueos por ID estable con migración idempotente y `max`; verificar historial, modo invitado, repetición, fallos de almacenamiento y ausencia de retroceso.
- [x] 2.2 Integrar `js/question-engine.js` con los niveles y factores del catálogo sin mover objetivos a actividades; verificar alternativas únicas, 1–10, tres preguntas actuales más un repaso en tablas 2–10, cuatro preguntas evaluables, estrellas 0–4 y exclusión del repaso del dominio.
- [x] 2.3 Mantener tabla 1 con regla `>=3/4` y tablas 2–10 con dos de tres rondas y siete factores `b`; verificar que una ronda de tabla 1 con `>=3/4` desbloquea tabla 2, que una ronda perfecta aislada en tablas 2–10 no desbloquea la siguiente y que nunca se ofrece tabla 11.

## 3. Presentación y compatibilidad de experiencia

- [x] 3.1 Conectar Home y selección de niveles con la vista habilitada del catálogo usando los controles, la estrella, Fola, texto de respaldo y recursos locales existentes; verificar en navegador local que invitado ve Mundo 1, nivel inicial y estados claros sin selector vacío.
- [x] 3.2 Verificar fallback de audio, almacenamiento y mundos no habilitados en navegador local, incluyendo no bloqueo de navegación y ausencia de rutas futuras; registrar resultado observable y capturas locales si corresponde.
- [x] 3.3 Revisar y actualizar únicamente la documentación de producto y trazabilidad autorizada por M01 (MVP, visión, DECISIONS D-003/D-008/D-025, ROADMAP, UX y TRACEABILITY), reflejando que la estructura es exclusiva de Mundo 1; verificar que no se cambian infraestructura, Pages, API ni repositorios externos.

## 4. QA local y cierre de evidencia

- [x] 4.1 Añadir o ajustar pruebas unitarias para catálogo, filtrado, migración, reglas de desbloqueo, matemáticas, voz/fallback y regresiones; verificar que están integradas en los scripts declarados.
- [x] 4.2 Añadir o ajustar pruebas de navegador local con Chromium para Home, niveles 1–10, Mundo 2 no habilitado, ronda y responsive automatizable; verificar resultados observables sin navegación pública ni llamadas remotas.
- [x] 4.3 Si existe lockfile, ejecutar `npm ci`; preparar Fola con `npm run prepare:fola` usando únicamente la caché/ZIP y checksum autorizados, y ejecutar `npm run build:pages`; registrar comandos y resultados reales. Evidencia Apply: `npm ci` exit 0; `npm run prepare:fola` exit 0, SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`, 490 clips y 25 catálogos; `npm run build:pages` exit 0. El EROFS inicial provenía del symlink `node_modules` compartido y de solo lectura; se movió de forma recuperable a `/tmp/multiplo-node-modules-backup.BSqfTX` y se creó un `node_modules` local ignorado.
- [x] 4.4 Ejecutar `npm test` y `npm run test:e2e` con el navegador local configurado, y `npm run test:metrics` solo si el Change afecta métricas y tras comprobar modo local; documentar fallos reales sin PASS ficticio. Evidencia Apply: `npm test` exit 0 (128 aprobadas, 33 omitidas, 0 fallidas); `npm run test:e2e` exit 0 (22 aprobadas, 0 fallidas). `test:metrics` no aplica: este Change no modifica métricas y no se ejecutó.
- [x] 4.5 Ejecutar validación OpenSpec, revisar trazabilidad requisito→prueba→evidencia, preparar el PR del repositorio con resumen, limitaciones y evidencia local, y verificar que no se declara implementación, despliegue o cierre sin resultados reales. Evidencia Apply: `openspec validate --changes "req-10-m01-definir-catalogo-extensible-de-mundo" --strict` exit 0 (1/1); la sección `Evidencia M01 — Issue #10` de `docs/TRACEABILITY.md` enlaza catálogo, filtrado, ronda/progresión/fallback/responsive con sus pruebas. `git diff --check` exit 0; candidato en rama `request-10-m01-definir-catalogo-extensible-de-mundo`, base actual `f2dcc761c3c524bac42c8bc229b60fcc10de59e1` antes de esta actualización. PR preparado: catálogo Mundo 1 extensible y pruebas locales; limitaciones: sin despliegue, API/red pública, mundos futuros habilitados ni métricas afectadas. No se creó PR remoto porque `gh` no está instalado; no se declara merge, Verify ni despliegue.
