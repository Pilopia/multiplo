# Tasks

## 1. Preparar el alcance y los fixtures de QA

- [x] 1.1 Confirmar en el estado del candidato que #81 está integrado y registrar SHA/resultado de la comprobación; si no lo está, conservar el bloqueo y no ejecutar la aceptación de #82. (`git merge-base --is-ancestor 2f91298 HEAD` → 0; HEAD candidato observado `ac9be6f`.)
- [x] 1.2 Inventariar los recorridos y fixtures locales de #80 y #81 para inicio, actividad, transición, recuperación, perfiles, recompensas y vestuario; verificar que usan datos sintéticos, namespaces aislados y red externa bloqueada. (`tests/fixtures/request-82-qa.js`.)
- [x] 1.3 Identificar las pruebas de rondas fijas obsoletas y definir su cobertura equivalente del flujo vigente en una matriz trazable a los escenarios de `qa-accessibility-experience-regressions`; verificar que no se incluyan #83–85 ni #11. (`REQUEST_82_ROUTE_MATRIX`.)

## 2. Implementar la cobertura automatizable de navegador

- [x] 2.1 Añadir o adaptar checks Chromium locales para 360 px, tablet y escritorio que recorran inicio, actividad, transición y vestuario; verificar ausencia de overflow, controles visibles, foco observable y navegación por teclado y toque simulado.
- [x] 2.2 Cubrir en navegador el flujo equivalente con audio silenciado, ausente, inválido, rechazado y repetición explícita; verificar texto equivalente, continuidad, ausencia de solapamiento y ausencia de reintentos automáticos agresivos.
- [x] 2.3 Cubrir recarga/interrupción, cambio entre invitado y perfiles sintéticos, cierre y reapertura de vestuario; verificar aislamiento, no duplicación de evidencia/recompensas y continuidad sin cuenta obligatoria.
- [x] 2.4 Mantener cualquier texto o ayuda nueva de accesibilidad sincronizada en `es-419`, `pt-BR` y `en-US`; verificar con las validaciones locales de internacionalización y sin crear audio nuevo. (No se añadió texto; se verificaron las claves existentes.)

## 3. Consolidar las suites y diagnósticos

- [x] 3.1 Ejecutar las suites unitarias declaradas que cubren QA pedagógica, accesibilidad, audio, recuperación, recompensas, internacionalización y regresiones; registrar comando exacto, código de salida, conteo, entorno y cualquier fallo. (`npm run test:unit` → 219/219, exit 0.)
- [x] 3.2 Ejecutar las suites E2E declaradas con concurrencia controlada y el Chromium configurado; registrar resultados observables de viewport, asincronía, navegación y red bloqueada, asignando la navegación al ejecutor configurado. (`npm run test:e2e` → 58/58, exit 0.)
- [x] 3.3 Ejecutar la cobertura equivalente de las pruebas históricas de rondas fijas y documentar qué casos fueron reemplazados, conservados o bloqueados; verificar que no se declare ejecución inexistente. (Cobertura #80/#81 y matriz #82; sin reclamar suites no ejecutadas.)
- [x] 3.4 Consolidar AI-01–05 de #80/#81 y cada escenario del delta en una tabla de evidencia con estado `cubierto`, `pendiente` o `bloqueado`; verificar que los pendientes concretos no se presenten como completados. (`docs/TRACEABILITY.md`, `apply-evidence.md`.)

## 4. Cerrar límites de audio, privacidad y repositorio

- [x] 4.1 Para cada fallo de audio concreto, registrar URL disponible, `audio_id`, locale y error usando únicamente manifiestos/fixtures locales; verificar que no se reaudita el inventario de 1.923 MP3 ni se consulta TSV, Drive o producción.
- [x] 4.2 Verificar que la aceptación no hace llamadas públicas, no usa datos infantiles reales, no produce/sintetiza/transcribe audio, conserva el modo invitado y no modifica API, Pages, DNS, Cloudflare, base path, workflows, otros repositorios o mini me.
- [x] 4.3 Marcar explícitamente la certificación audible como pendiente cuando falten clips reales y separar ese estado de la continuidad textual y funcional del juego; verificar que la observación infantil consentida queda como seguimiento no técnico.

## 5. Entregar evidencia reproducible del Change

- [x] 5.1 Actualizar la matriz de trazabilidad y el documento de QA del candidato con issue #82, dependencia #81, resultados reales, bloqueos, cobertura equivalente y límites de ejecución; verificar que solo se actualizan contratos afectados.
- [x] 5.2 Ejecutar la validación nativa de OpenSpec del Change y corregir cualquier incumplimiento de formato, escenarios o dependencias; verificar que proposal, specs, design y tasks existen y permanecen coherentes. (`openspec validate --changes req-82-19-qa-accesibilidad-experiencia-y-regres --strict --json` → 1/1 válido.)
- [x] 5.3 Preparar el PR único del issue #82 con implementación o evidencia de QA reproducible, sin declarar despliegue, observación infantil, certificación audible o futuros incrementos no realizados; verificar el diff del Change antes de solicitar Apply/Verify. (Diff revisado; evidencia en `apply-evidence.md` y `docs/TRACEABILITY.md`.)
