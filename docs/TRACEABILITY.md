# Múltiplo — Trazabilidad de objetivos a requisitos, issues y activos

## Request #142 — B06 memoria/asociación en Aventura

| Escenario Gherkin | Implementación | Prueba local |
|---|---|---|
| DADO un grado y semilla, CUANDO se genera B06, ENTONCES usa exactamente 2/3/4 pares, relación explícita, factores 1–10 y tarjetas inicialmente ocultas | `js/memory-association-activity.js`, `js/activity-catalog.js` | `tests/request-142-b06.test.js` |
| DADO dos tarjetas visibles incompatibles, CUANDO se confirman, ENTONCES no consume pares, las devuelve a disponibles y bloquea Continuar | `selectMemoryCard()`, `js/app.js` | `tests/request-142-b06.test.js`, `tests/request-142-b06-e2e.test.js` |
| DADO dos tarjetas visibles compatibles, CUANDO se confirman, ENTONCES quedan resueltas y solo el último par habilita un avance idempotente | `selectMemoryCard()`, `advanceAdventure()` en `js/app.js` | `tests/request-142-b06.test.js`, `tests/request-142-b06-e2e.test.js` |
| DADO un invitado en Jugar/Continuar, CUANDO completa B06 con teclado, toque o clic, ENTONCES ve relación/grado/texto, conserva fallback local y no modifica ronda clásica, dominio, estrellas o sincronización | `js/adventure-orchestrator.js`, `js/app.js`, `css/styles.css` | E2E Chromium local con red externa bloqueada |

Evidencia Apply del worktree: `npm run test:req142:unit`, `npm run test:req142:e2e`, `npm run test:req140:e2e` y `node --test tests/adventure-orchestration.test.js` pasan con exit 0. La suite completa `npm test` se ejecuta como regresión final y debe conservar exit 0; se registrará el código exacto en las tareas OpenSpec. Captura local: `/tmp/request-142-b06-memory.png`. No se modifican Pages, DNS, proxy, base path, workflows, API, infraestructura ni se despliega. `POST_PR1_E2E_PENDING`. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

## A02 — actividades obligatorias de producto en cualquier fase

| Escenario Gherkin | Implementación | Prueba local |
|---|---|---|
| DADO un plan nuevo con producto en Entrenamiento o Cierre, CUANDO falla y reintenta, ENTONCES conserva opciones/operación y solo el acierto habilita Continuar | `js/adventure-product-activity.js`, `js/app.js` | `tests/adventure-product-activity.test.js`, `tests/adventure-product-activity-e2e.test.js` |
| DADO un cambio de actividad, CUANDO se renderiza la siguiente tarjeta, ENTONCES se limpia el feedback textual y anunciable y no se duplica el avance | `js/app.js` | `tests/adventure-product-activity-e2e.test.js` |
| DADO un plan histórico, familia no soportada o payload incompleto, CUANDO se carga, ENTONCES conserva tratamiento y no acredita producto | `js/adventure-product-activity.js`, `js/app.js` | `tests/adventure-product-activity.test.js`, `tests/adventure-product-activity-e2e.test.js` |
| DADO QA pre-PR1, CUANDO navega Chromium, ENTONCES usa worktree local, datos sintéticos, red externa bloqueada y `MULTIPLO_STAGING_URL` queda reservado para post-merge | `tests/adventure-product-activity-e2e.test.js` | E2E Chromium local |

Dependencia FIFO: #135 (mecánica `multiplication-choice-v1` y payload determinista). A02 no modifica specs canónicas, API, infraestructura, Pages, workflows ni staging. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

## Request #80 — `pedagogical-adventure-qa`

| Escenario | Implementación | Prueba local |
|---|---|---|
| Dependencia FIFO #79, cuatro perfiles sintéticos aislados y red externa bloqueada | `tests/fixtures/pedagogical-adventure-qa.js`, `tests/pedagogical-adventure-qa.js` | `tests/pedagogical-adventure-qa.test.js` |
| Tres ciclos, fases, adaptación, repaso, trazas deterministas y comparación de rutas | `runPedagogicalQa()`, `compareProfiles()`, `verifyVariety()` | `tests/pedagogical-adventure-qa.test.js` |
| Reto contextual omitible y fallback de audio con texto | `skipContextualChallenge()`, `audioFixture()` | `tests/pedagogical-adventure-qa.test.js` |
| Inicio infantil, transición, omisión, responsive 360/768/1280 y cero solicitudes externas | ejecutor Chromium local | `tests/pedagogical-adventure-qa-e2e.test.js` |

Evidencia Apply local: las pruebas específicas unitarias (6/6) y E2E Chromium (1/1) pasan con exit 0. La dependencia #79 se verifica contra el merge local `4be680cb33b0b1cfffb3e4da4fbed187592cc139` y esta sección. La entrega distingue QA técnica/pedagógica del recorrido de cualquier certificación de aprendizaje: no cubre QA lingüística integral, importación editorial, inventario/audio nuevo, producción, despliegue ni incrementos posteriores. Regresiones completas y validación OpenSpec quedan registradas en el artefacto Apply cuando se ejecuten. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

## Request #79 — cache offline y matriz de cobertura editorial

| Comportamiento | Implementación | Prueba local |
|---|---|---|
| Identidad versionada por catálogo, locale, `audio_id` y namespace; bytes, cuota, corrupción, invalidación y fallback memoria | `js/offline-audio-cache.js` | `tests/request-79-offline-cache.test.js` |
| Reproductor cache-first, hit/miss offline, fallback textual, una voz y precarga explícita acotada | `js/narration-audio-player.js` | `tests/request-79-offline-cache.test.js`, `tests/request-79-offline-cache-e2e.test.js`, regresiones #69 y #76–78 |
| Matriz determinista de eventos reales y tres locales con `covered`, `missing`, `extra`, `invalid`, `not-applicable` | `js/audio-coverage-matrix.js` | `tests/request-79-offline-cache.test.js` |
| Chromium local online→offline, locale, accesibilidad, overflow y cero red externa | `tests/request-79-offline-cache-e2e.test.js` | `npm run test:e2e` |

Evidencia Apply local: `npm run test:unit` terminó con 209/209 pruebas y exit 0; el E2E específico de Request #79 terminó con 2/2 y exit 0. La validación usa fixtures, mocks, servidor Chromium local y bloqueo de red externa. La matriz mantiene separado el inventario aprobado de 1.923 MP3 y no accede al TSV remoto, no descarga ni produce audio, no certifica cobertura incompleta y no declara publicación, PR, despliegue ni transporte real. La dependencia FIFO integrada es #78; se sustituye únicamente el fragmento autorizado de #60. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

## Request #78 — audio editorial inglés en-US

| Comportamiento | Implementación | Prueba local |
|---|---|---|
| Fixture TSV local de 641 filas, integridad por entrada y transporte separado | `tests/fixtures/request-78-audio.js`, `js/editorial-manifest-importer.js` | `tests/request-78-audio.test.js` |
| Cobertura completa/incompleta y mapping estricto por `en-US` + `audio_id`, con ES/PT intactos | `js/request-78-audio.js`, `js/editorial-contract.js` | `tests/request-78-audio.test.js`, regresiones #76/#77 |
| Fallback inglés, URL inválida/corrupción/play rechazado, cancelación y callbacks obsoletos | `js/request-78-audio.js`, `js/narration-audio-player.js` | `tests/request-78-audio.test.js` |
| Evento inglés observable, invitado, viewport 360px y red externa bloqueada | `tests/request-78-audio-e2e-local.test.js` | `npm run test:e2e` (53/53) |

Evidencia Apply local del candidato: `npm run test:unit` (184/184, exit 0) y `npm run test:e2e` (53/53, exit 0). La suite usa fixtures sintéticos y bloquea red externa; no certifica acceso al TSV/Drive aprobado, importación editorial real, publicación ni despliegue. No se crean MP3 de reemplazo en el repositorio.

## Request #77 — audio editorial portugués pt-BR

| Comportamiento | Implementación | Prueba local |
|---|---|---|
| Inventario editorial pt-BR de 641 filas, validación individual y transporte bloqueado | `tests/fixtures/request-77-audio.js`, `js/editorial-manifest-importer.js` | `tests/request-77-audio.test.js` |
| Resolución estricta por `locale + audio_id`, texto portugués separado y sin fallback | `js/request-77-audio.js`, `js/editorial-contract.js` | `tests/request-77-audio.test.js` |
| Cambio es-419 → pt-BR, cancelación y callback tardío | `js/narration-audio-player.js`, `js/request-77-audio.js` | `tests/request-77-audio-e2e-local.test.js` |
| Invitado, responsive y cero red externa | aplicación estática existente + resolver local | E2E Chromium de `tests/request-77-audio-e2e-local.test.js` |

Este Change cubre únicamente el fragmento autorizado de #60 asociado a #77. No declara #60 completo, #11, transporte real, publicación ni despliegue.

## Request #75 — importador local y esquema de manifiesto

| Comportamiento | Implementación | Prueba local |
|---|---|---|
| Manifiesto JSON determinista por `locale`/`audio_id`, provenance, estado, SHA-256, bytes, duración y formato | `js/editorial-manifest-importer.js`, fixture sintético `tests/fixtures/request-75-manifest.js` | `tests/request-75-manifest-importer.test.js` |
| TSV/MP3 local, asociaciones ambiguas o ausentes, hash y decodificación rechazados sin sustitutos ni mutación de originales | `parseEditorialTsv()`, `importEditorialManifest()` | prueba unitaria de corrupción, hash, TSV, duplicado y bytes |
| Preflight independiente y evidencia `no confirmado` ante fallo de transporte; fixtures no certifican importación real | `runPreflight()`, `fixtureEvidence()` | prueba con mock 403 y red bloqueada |
| Matriz editorial consume solo entradas validadas y conserva texto UI/TTS separado | `validateManifestVoiceMapping()`, `resolveValidatedManifestVoice()` | prueba de integración de manifiesto y regresión #71/#74 |
| Fallback textual, invitado, navegación y responsive sin red ni importador en runtime | PWA existente; E2E local | `tests/request-75-manifest-importer-e2e.test.js` |

La dependencia FIFO inmediata es Request #74, integrada en `HEAD` `7820cdf15bbda4a96390d3ab4f9ecde02140b120` (PR #110). Este Change no ejecuta #60 completo ni #76–#78, no descarga el lote aprobado y no modifica Pages, DNS, Cloudflare, workflows, base path, API común o infraestructura. La evidencia es local del candidato Apply: no declara transporte editorial real, publicación ni despliegue.

## Request #68 — diccionario e integración de textos EN

| Comportamiento | Implementación | Prueba local |
|---|---|---|
| Catálogo `en-US` completo, glosario, placeholders, plurales y matemática | `js/i18n-contract.js`, `js/editorial-contract.js` | `tests/request-68-english-editorial.test.js` |
| Matriz EN y columnas TSV independientes, audio opcional y fallback | `js/editorial-contract.js`, `docs/EDITORIAL_VOICE_MATRIX.md` | `tests/request-68-english-editorial.test.js` |
| Invitado, familias, selector, `lang`, foco y responsive sin red externa | `js/app.js`, `docs/EDITORIAL_GLOSSARY_EN_US.md` | `tests/request-68-english-editorial-e2e.test.js` |

Esta evidencia es Apply local del candidato activo; no certifica Verify,
revisión independiente, PR, publicación ni despliegue.

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. Trazabilidad: A01→AI-01, A02→AI-03, A03→AI-02/03, A04→AI-04, A05→AI-05, A06→AI-06 y regresión AI-01–05. Cada Change vincula Gherkin, tareas, pruebas y evidencia; no declarar cumplimiento anticipado.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Marco normativo vigente — Pilopia (2026-12-07)

La línea base implementada y el alcance aprobado para los próximos incrementos son conceptos distintos. Los issues de la organización [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues) son la fuente ejecutable; #1 y #2 están cerrados, #3 es el siguiente incremento, seguido por #4, #5, #10, #12–#20. #11 permanece disabled y no constituye dependencia. Las decisiones de esta sección y D-PIL-01 a D-PIL-07 de DECISIONS.md sustituyen las prohibiciones históricas incompatibles, exclusivamente para el issue autorizado. No requieren otra decisión humana por el mero hecho de ampliar el MVP. Las specs canónicas OpenSpec describen lo implementado; sus deltas se incorporan mediante cada Change, no anticipadamente.

- Múltiplo es un frontend autónomo en Pilopia/multiplo, con artefacto y publicación independientes. URL pública https://pilopia.com/multiplo/ resuelta por infraestructura existente; no presupone carpeta física, base path ni cambio de Pages, DNS, proxy o workflows. API común objetivo https://api.pilopia.com; un endpoint legado encontrado en el código es línea base, no nuevo destino autorizado ni requisito de migración fuera de #5. No intervenir en sitios históricos de silverman.pro.
- Juego invitado gratuito, local, sin cuenta obligatoria. #3 autoriza identidad Google de adulto, acceso infantil y selección de perfiles autorizados; #4 sincronización voluntaria del progreso y envío de evidencia autorizada; #5 métricas agregadas anónimas separadas, con corte controlado y sin doble contabilización. No crear backend propio ni panel familiar/escolar en Múltiplo.
- Desarrollo y QA autorizados con datos sintéticos y mocks locales. La activación de tratamiento real de datos infantiles requiere resolución jurídica y autorización operativa posterior; no es condición de Explore/Propose/Apply/Verify. No activar envíos reales nuevos por estos Changes. No navegar a sitios públicos ni realizar llamadas remotas en pruebas de Múltiplo; cualquier verificación independiente de la API pública requiere autorización y queda fuera de estos issues.
- Cuarta iteración aprobada: #10 Mundo 1 y niveles/objetivos extensibles, #12 agrupaciones, #13 minijuegos, #14 pistas, #15 retroalimentación, #16 generación determinista, #17 sesiones recuperables, #18 retos opcionales, #19 adaptación determinista, #20 footer. Se implementa incrementalmente, no todo en #3. Mantener cuatro preguntas evaluables y una demostración, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente correctos, repaso excluido, estrellas 0–4, desbloqueos no regresivos y sin tabla 11. Sin castigos ni IA en runtime.
- Los documentos y referencias de silverberdi/multiplo, Request #20/#21/#29/#32/#33/#42–#46 y restricciones originales del MVP son antecedentes de la línea base, no issues numerados del backlog actual. Las evidencias históricas no acreditan los incrementos pendientes. Conservarlas sin convertirlas en nuevos gates.

## Request #12 — agrupaciones interactivas

| Escenario Gherkin | Implementación | Evidencia Apply |
|---|---|---|
| Given `3×2`, When construye y comprueba, Then tres grupos, suma `2+2+2=6` y total seis | `js/agrupaciones.js`, `js/app.js` | `tests/agrupaciones.test.js`, `tests/request-12-grouping-e2e.test.js` |
| Given total seis con grupos desiguales, Then no se acepta y guía a igualar | `js/agrupaciones.js`, `js/app.js` | unitario de grupos desiguales + E2E feedback |
| Límites `1×1`, `10×10`, grupos `1..10`, elementos `0..10` | `js/agrupaciones.js` | `tests/agrupaciones.test.js` |
| Cambio explícito `3×2`/`2×3` conserva total y etiqueta orientación | `js/agrupaciones.js`, `index.html` | unitario + E2E |
| Toque/clic/teclado, reinicio, abandono y retorno sin penalización | `js/agrupaciones.js`, `js/app.js` | `tests/request-12-grouping-e2e.test.js` |
| Guía textual y fallback sin audio nuevo; práctica fuera del progreso | `js/app.js`, `js/agrupaciones.js` | regresión `npm test` + E2E |

La práctica no modifica Pages, base path, DNS, proxy, workflows, API ni otros repositorios. Esta evidencia es Apply del candidato activo; no certifica Verify, revisión independiente o despliegue.

## Request #13 — minijuegos opcionales de sumas y patrones

| Escenario / requisito | Implementación | Prueba |
|---|---|---|
| Catálogo ofrece únicamente suma repetida, conteo por intervalos y patrón aritmético | `js/optional-practice.js`, `index.html`, `js/app.js` | `tests/optional-practice.test.js`, `tests/request-13-optional-practice-e2e.test.js` |
| Hueco único, solución `4+4+__=12`, pasos 1–10 y límites 1–100 | `js/optional-practice.js` | unitarias de generadores y validación |
| Semilla inyectable, tres alternativas únicas y regeneración/validación determinista | `js/optional-practice.js` | unitaria de semillas y alternativas |
| Primer intento separado, storage corrupto/bloqueado y progreso clásico intacto | `js/optional-practice.js`, `js/app.js` | unitarias de storage + E2E de aislamiento |
| Consigna, dificultad, explicación, toque/clic/teclado y fallback textual | `index.html`, `css/styles.css`, `js/app.js` | E2E Chromium responsive + suite Fola existente |
| Ronda clásica conserva cuatro preguntas y reglas de progresión | código existente sin modificación de motor | `npm test`, `npm run test:e2e` |

La práctica no modifica Pages, base path, DNS, proxy, workflows, API, assets ni otros repositorios. Esta evidencia es Apply del candidato activo; no certifica Verify, revisión independiente o despliegue.

## Request #140 — B04 sumas repetidas en Aventura

| Escenario Gherkin | Implementación | Evidencia Apply |
|---|---|---|
| Given `4 + □ + 4`, When el niño elige `3`, Then se rechaza; When elige `4`, Then completa la suma | `js/optional-practice.js`, `js/app.js` | `tests/request-140-b04.test.js`, `tests/request-140-b04-e2e.test.js` |
| Given tres grupos de cuatro, When construye `4 + 4 + 4`, Then exige tres términos iguales y total doce | `js/optional-practice.js`, `js/app.js` | prueba contractual positiva/negativa + E2E local |
| Given `4 + 4 + 4`, When elige `8`, Then rechaza; When elige `12`, Then asocia el producto | `js/optional-practice.js`, `js/app.js` | prueba de payload manipulado + E2E local |
| Given Aventura invitada, When omite o completa la práctica, Then retorna al ciclo sin dominio, estrellas ni desbloqueos | `js/app.js`, `js/adventure-orchestrator.js` existente | E2E local y regresión de orquestación |
| Given red externa o audio/almacenamiento no disponible, Then conserva controles/texto y continuidad local | `js/app.js`, `js/optional-practice.js` | suite unitaria de fallback + E2E con red bloqueada |

La evidencia es local del Apply; no implica despliegue, revisión independiente, PR mergeado ni Verify post-PR1.

## Request #14 — pistas progresivas

| Escenario / requisito | Implementación | Evidencia Apply |
|---|---|---|
| Estado monotónico 0–3, reinicio al cambiar de pregunta y primer intento inmutable | `js/question-engine.js`, `js/app.js` | `tests/request-14-hints.test.js` |
| Grupos dirigidos, conteo parcial con hueco y explicación completa bajo umbral, incluidos `1×1`, `5×6`, `10×10` | `js/question-engine.js`, `js/app.js` | `tests/request-14-hints.test.js`, `tests/request-14-hints-e2e.test.js` |
| Fallback textual/visual, repetición sin consumir pista, audio silenciado y storage defensivo | `js/star-guide.js`, `js/app.js`, `js/learning-history.js` | `tests/request-14-hints-e2e.test.js`, `tests/learning-history.test.js` |
| Registro local de `hintShown`, nivel máximo y acierto con ayuda con compatibilidad histórica | `js/learning-history.js` | `tests/learning-history.test.js` |

Evidencia Apply local: `node --test tests/request-14-hints.test.js tests/learning-history.test.js` y `node --test --test-concurrency=1 tests/request-14-hints-e2e.test.js`, ambos con exit code 0; el E2E usa Chromium contra servidor local, prueba `360×800`, `768×1024` y `1280×800`, y no llama `api.pilopia.com`. Esta evidencia no certifica Verify, revisión independiente, validación humana, publicación ni despliegue.

## Matriz vigente de incrementos (prevista, no evidencia de entrega)
| RF/RNF | Issue Pilopia | Decisión | Verificación prevista |
|---|---|---|---|
| PIL-RNF-01 publicación independiente | #1/#2 cerrados; regresión en todos | D-PIL-01 | Build y recursos locales, sin cambios de infraestructura |
| PIL-RF-03 identidad opcional | #3 | D-PIL-02 | P-Q03: invitado, adulto, infantil, recuperación, logout, refresh, aislamiento |
| PIL-RF-04 progreso voluntario | #4 | D-PIL-03 | P-Q04: importación, duplicados, 409, 403/423, checkpoint |
| PIL-RF-05 métricas anónimas | #5 | D-PIL-04 | P-Q05: DTO, dedupe, cookies, corte, offline |
| PIL-RF-10 mundo y niveles | #10 | D-PIL-05 | P-Q10: catálogo, migración, invariantes |
| PIL-RF-12 agrupaciones | #12 | D-PIL-05 | P-Q12: grupos iguales, toque/teclado |
| PIL-RF-13 minijuegos | #13 | D-PIL-05 | P-Q13: solución única y práctica separada |
| PIL-RF-14 pistas | #14 | D-PIL-05 | P-Q14: estados 0–3, primer intento |
| PIL-RF-15 feedback | #15 | D-PIL-05 | P-Q15: refuerzo sin puntaje extra |
| PIL-RF-16 semillas | #16 | D-PIL-05 | P-Q16: reproducibilidad y cobertura |
| PIL-RF-17 sesiones | #17 | D-PIL-05 | P-Q17: checkpoint, recarga, no duplicación |
| PIL-RF-18 retos | #18 | D-PIL-05 | P-Q18: voluntarios, no desbloqueo |
| PIL-RF-19 adaptación | #19 | D-PIL-05 | P-Q19: determinismo, evidencia insuficiente |
| PIL-RF-20 identidad corporativa | #20 | D-PIL-07 | P-Q20: logo, enlaces y responsive |
| PIL-RNF-06 privacidad y QA | Todos | D-PIL-06 | Datos sintéticos, mocks, evidencia local, sin activación real |

## Request #16 — generación determinista de actividades

| Comportamiento | Implementación | Evidencia Apply local |
|---|---|---|
| Entrada normalizada, semilla/versionado, PRNG local y planes reproducibles | `js/question-engine.js` | `tests/deterministic-activity.test.js` |
| Cobertura del catálogo 1–10, tres actuales + repaso, orientación `a×b` y opciones únicas | `js/question-engine.js`, `js/world-catalog.js` | unitarias M09 y regresiones v1.2/M01 |
| Persistencia tolerante de semilla y representación sin tocar progresión | `js/question-engine.js`, `js/app.js` | unitaria de namespaces + `tests/deterministic-activity-e2e.test.js` |
| Navegación, responsive y fallback local sin servicios públicos | `js/app.js` | E2E Chromium contra servidor local |

Las pruebas de #16 usan semillas y datos sintéticos; no implementan checkpoints de #17 ni realizan llamadas a la API pública.

Los RF/RNF y Q históricos se conservan como regresiones cuando sean compatibles con el incremento. Las excepciones explícitas anteriores sustituyen los enunciados históricos absolutos. Actualizar evidencia y specs únicamente al ejecutar cada Change; no exigir modificar pruebas de issues futuros.

## Registro de línea base e historial

Las secciones siguientes conservan contexto y evidencia anterior. Sus restricciones de alcance, numeración y decisiones pendientes se interpretan como históricas cuando estén expresamente sustituidas por el marco vigente; no son gates adicionales. Las invariantes no sustituidas siguen vigentes.
**Estado:** matriz actualizada con trazabilidad técnica de v1.2; no sustituye la evidencia de Verify.

## V3-01 (#42) — historial educativo local sin telemetría

| Comportamiento | Implementación prevista | Criterios de trazabilidad |
|---|---|---|
| Historial acotado de sesiones, rondas y preguntas concluidas, separado del progreso | `js/learning-history.js`, `js/app.js` | RF-07, RNF-03, RNF-06; delta `learning-history-local-metrics` |
| Métricas/deltas puros por fecha UTC, tabla y par dirigido; primer intento, pista, reintentos y tiempo activo | `js/learning-history.js` | Escenarios de métricas y privacidad del Issue #42 |
| Persistencia local tolerante; ninguna petición de red | `js/learning-history.js`, `js/app.js` | Q-13–Q-19; tests unitarios y E2E abajo |

Evidencia de Apply: `npm run test:unit` (35 aprobadas), `npm run test:e2e` (los tres nuevos E2E de V3-01 aprobados; un fallo transitorio de otra prueba antigua de bienvenida) y `npm test` (68 aprobadas, 33 omitidas, 0 fallidas). Esto no implica Verify, revisión independiente ni despliegue. La ingestión remota de #43 y la integración de #44 son cambios separados y no forman parte de #42.

## Request #3 Pilopia — identidad opcional

| Comportamiento | Implementación | Evidencia Apply |
|---|---|---|
| Adaptador de API con `credentials: include`, bearer/CSRF y rutas autorizadas | `js/auth-api.js` | `tests/auth-unit.test.js` |
| Marcador efímero, callback único, refresh coordinado y logout en memoria | `js/auth-session.js` | `tests/auth-unit.test.js`, E2E local |
| Contextos de perfil UUID aislados y conservación de claves invitadas | `js/auth-context.js`, `js/progression.js`, `js/learning-history.js` | `tests/auth-unit.test.js`, regresión existente |
| Entrada opcional en Inicio, juego gratis, login infantil y recovery 204 | `index.html`, `js/app.js`, `css/styles.css` | fixtures sintéticos y navegador local |

### Corrección y evidencia del candidato activo

| Escenario Request #3 | Implementación | Prueba local |
|---|---|---|
| Adulto ve perfiles estrictamente normalizados, elige uno y no se selecciona otro; lista vacía conserva invitado y muestra familias | `normalizeProfiles()` y `renderProfiles()` en `js/auth-api.js`/`js/app.js`; `#families-link` en `index.html` | `tests/auth-unit.test.js`, `tests/e2e-browser.test.js` |
| 401, 403, 423, 429 y red tienen mensajes observables; 401/403 limpian contexto y 423/red/429 no reintentan agresivamente | `js/auth-feedback.js`, handlers de `js/app.js` | `tests/auth-unit.test.js`, E2E local |

La evidencia es específica del worktree activo y se actualizará con los códigos de salida finales en el artefacto OpenSpec; no certifica Verify, revisión independiente, PR ni despliegue.

La evidencia de esta sección es Apply del candidato activo; no certifica Verify, revisión independiente, PR ni despliegue.

## Request #33 — celebraciones breves y variadas

| Comportamiento | Implementación | Evidencia Apply |
|---|---|---|
| Acierto ordinario: feedback textual/semántico inmediato, estado celebrando y `acierto.wav`, sin felicitación Fola repetitiva | `js/app.js`, `js/star-guide.js`, `css/styles.css` | `tests/request-33-celebration.test.js`, `tests/fola-audio-routing-e2e.test.js` |
| Voz reservada para bienvenida, Aprende, consigna, pista y cierre; cancelación de voz/efectos obsoletos | `js/app.js`, `js/star-guide.js` | `tests/request-33-celebration.test.js`, `tests/fola-audio-routing-e2e.test.js` |
| Silencio, fallback de reproducción, reduced-motion y continuidad rápida | `js/star-guide.js`, `css/styles.css` | `tests/request-33-celebration.test.js`, `tests/fola-audio-routing-e2e.test.js` |

La evidencia de Apply de Request #33 se ejecuta en el worktree candidato con los comandos y exit codes registrados en sus tareas OpenSpec. No afirma Verify, revisión independiente, validación humana, publicación ni despliegue.

## Request #45 — atribución de Pilopia

| Comportamiento | Implementación | Evidencia Apply |
|---|---|---|
| Footer existente conserva su texto informativo y muestra una sola vez las frases aprobadas `Desarrollado por Pilopia` y `Juegos hechos con cariño`, sin variantes de marca ni enlaces | `index.html` | `tests/request-45-branding.test.js`, `tests/request-45-branding-e2e.test.js` |
| Atribución secundaria, estática, accesible y con wrapping natural dentro de la única superficie `footer.app-footer` | `css/styles.css`, `index.html` | `tests/request-45-branding.test.js`, `tests/request-45-branding-e2e.test.js` |
| Navegación y responsive sin overflow en móvil estrecho, tablet y escritorio | `tests/request-45-branding-e2e.test.js` | `npm run test:e2e` |

La cobertura de Request #45 se vincula a Request #45, RF-01 y RNF-03/RNF-04/RNF-07, y a los escenarios del delta `web-base-responsive-pwa` (frases exactas, superficie existente, responsive, accesibilidad estática y ausencia de variantes). Esta sección registra evidencia técnica de Apply únicamente; no certifica Verify, revisión independiente, validación humana, publicación ni despliegue.

## Request #32 — concordancia singular/plural en grupos dirigidos

| Comportamiento | Implementación | Evidencia Apply |
|---|---|---|
| Composición común `a×b`, con `a=1` en singular y `b=1` como «una manzana» | `js/aprende.js`, `js/question-engine.js` | `tests/request-32-singular-plural.test.js` |
| Aprende, pistas y narración conservan la orientación dirigida y los assets existentes | `js/aprende.js`, `js/question-engine.js`, `js/star-guide.js` | `tests/request-32-singular-plural.test.js`, `tests/request-32-singular-plural-e2e.test.js` |
| Fallback no bloqueante ante fallo de reproducción Fola | `js/star-guide.js` | `tests/request-32-singular-plural.test.js`, suite Fola de `npm test` |
| Responsive y producto alto sin regresión | `tests/request-32-singular-plural-e2e.test.js`, `tests/v12-e2e.test.js` | `npm run test:e2e` |

La evidencia de Apply de este cambio se ejecutó en el worktree activo con `npm run test:unit`, `npm run test:e2e` y `npm test`, todos con exit code 0. La búsqueda de plantillas no encontró formas discordantes en código ni recorridos afectados. Esta sección no certifica Verify, revisión independiente, publicación ni despliegue.

Cobertura de requisitos: Request #32 afecta RF-02, RF-03 y RF-04, además de RNF-02, RNF-05 y RNF-07; los escenarios de singular/plural, orientación `a×b`, pista, fallback y responsive están cubiertos por las pruebas citadas arriba.

## Request #29 — estrellas, dominio y cierre condicionado

| Comportamiento | Implementación | Evidencia Apply |
|---|---|---|
| Estrellas separadas del dominio; tabla 1 avanza con >=3/4 y tablas 2–10 requieren rondas + 7 factores | `js/progression.js`, `js/app.js` | `tests/v12-change.test.js`, `tests/v12-e2e.test.js` |
| Factores pendientes dirigidos, primer intento y repaso separados | `js/question-engine.js`, `js/app.js` | `tests/v12-change.test.js` |
| Cierre muestra rondas/factores pendientes y no ofrece tabla inexistente | `index.html`, `js/app.js` | `tests/v12-e2e.test.js` |
| Persistencia local defensiva y acceso tras recarga | `js/progression.js` | `tests/v12-change.test.js`, `tests/v12-e2e.test.js` |

La evidencia candidata se obtuvo con `npm run test`, `npm run test:unit` y `npm run test:e2e`, todos con salida 0. El paquete Fola ignorado se preparó con SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` según `docs/ASSETS.md`; no forma parte del candidato Git.

## Request #21

| Requisito | Implementación | Evidencia |
|---|---|---|
| Catálogo de 100 parejas dirigidas | `js/progression.js`, `js/question-engine.js` | `tests/v12-change.test.js` |
| Aprende y pistas hasta 10×10 | `js/aprende.js`, `css/styles.css`, `js/app.js` | `tests/v12-change.test.js`, `tests/v12-e2e.test.js` |
| Dominio, migración y tolerancia local | `js/progression.js` | `tests/v12-change.test.js` |
| Voz Fola/fallback y recursos existentes | `js/star-guide.js`, `js/fola-catalog.js` | suites Fola existentes y E2E |

## Request #5 — métricas anónimas (Apply)

| Requisito | Implementación | Escenarios/pruebas |
|---|---|---|
| RF-05 / RNF-06 DTO cerrado, UTC, dedupe y aislamiento | `js/anonymous-metrics.js`, `js/metrics-session.js`, `js/metrics-outbox.js` | `tests/anonymous-metrics.test.js`, `tests/metrics-outbox-e2e.test.js` |
| RF-05 / RNF-06 historial y progreso separados, offline y no bloqueo | `js/learning-history.js`, `js/app.js` | `tests/learning-history.test.js`, `tests/learning-history-e2e.test.js` |
| RF-05 operación local con destino configurable, sin legado activo | `js/metrics-outbox.js`, documentación MVP/visión | `npm run test:metrics`, `npm run build:pages`, `openspec validate` |

La evidencia de esta sección es específica del worktree del Change y no certifica Verify, revisión independiente, publicación ni despliegue.

## Request #53 / AI-02 — aventura continua

| Resultado | Implementación | Evidencia local |
|---|---|---|
| Plan determinista de 5–13 actividades en calentamiento, entrenamiento y cierre, con retos omitibles y razones | `js/adventure-orchestrator.js`, `js/app.js` | `tests/adventure-orchestration.test.js`, `tests/adventure-orchestration-e2e.test.js` |
| Evidencia separada de ayudas, repaso, refuerzo, estrellas e historial clásico; dominio por oportunidades autónomas, formatos y ciclos | `js/adventure-orchestrator.js` | `tests/adventure-orchestration.test.js` |
| Checkpoint v2 en el almacén existente, migración v1 repetible, aislamiento y fallback en memoria | `js/session-recovery.js`, `js/progress-sync.js` | `tests/adventure-orchestration.test.js`, `tests/session-recovery.test.js` |
| Audio/texto reutiliza catálogo español existente; sin recursos nuevos ni red de QA | `js/adventure-orchestrator.js`, `js/fola-adventure-text.js` | `tests/adventure-orchestration.test.js`, E2E con interception |

El Change corresponde a Request #53 y AI-02. #54–#61, audio producido, infraestructura, publicación y despliegue no se declaran implementados.

## 1. Convenciones
- **OBJ:** objetivo de producto o aprendizaje.
- **RF:** requisito funcional.
- **RNF:** restricción no funcional.
- **D:** decisión documentada en [DECISIONS.md](DECISIONS.md).
- **Issue:** unidad de entrega planificada en GitHub (no representa implementación terminada).
- **Q:** escenario transversal verificable en [QUALITY_AND_VALIDATION.md](QUALITY_AND_VALIDATION.md).

## 2. Objetivos y cobertura
| Objetivo | Resultado observable esperado | Requisitos | Issues | Evidencia |
|---|---|---|---|---|
| OBJ-01 Comprender multiplicaciones | Relaciona grupos + suma + producto | RF-03, RF-04 | #3, #4 | Q-02, Q-03 |
| OBJ-02 Jugar autónomamente | Puede usar voz, texto y controles simples | RF-01, RF-02 | #1, #2 | Q-01, Q-09, Q-10 |
| OBJ-03 Practicar sin miedo al error | Pide pistas, reintenta sin castigo | RF-04, RF-05 | #4, #6 | Q-04 |
| OBJ-04 Avanzar gradualmente | Desbloqueo comprobable según aciertos iniciales | RF-06, RF-07 | #5, #6 | Q-05–Q-08 |
| OBJ-05 Validar un MVP rápido | Una ronda jugable en 3 factores de forma | RNF-01–RNF-05 | #1–#7 | Q-01–Q-12 + observación |

## 3. Requisitos funcionales
| ID | Descripción | Decisión | Issue principal | Escenario(s) |
|---|---|---|---|---|
| RF-01 | Inicio y cuatro vistas con acciones claras | D-004, D-013 | [#1](https://github.com/silverberdi/multiplo/issues/1) | Q-01, Q-10 |
| RF-02 | Estrella guía, instrucciones voz+texto, repetir/silenciar y clips Fola preparados | D-005, D-006 | [#2](https://github.com/silverberdi/multiplo/issues/2), Request #20 | Q-01, Q-09, Q-10 |
| RF-03 | Demostración de grupos, suma y producto | D-002, D-003, D-008 | [#3](https://github.com/silverberdi/multiplo/issues/3) | Q-02 |
| RF-04 | Tres tipos de ejercicio, tres respuestas únicas, pistas | D-009, D-010 | [#4](https://github.com/silverberdi/multiplo/issues/4) | Q-03, Q-04 |
| RF-05 | Reintentos sin sanción y primer intento inmutable | D-010, D-019 | [#4](https://github.com/silverberdi/multiplo/issues/4) | Q-04, Q-06 |
| RF-06 | Tablas 1–10, dominio acumulado y cierre sin tabla 11 | D-007, D-011, Request #21 | [#5](https://github.com/silverberdi/multiplo/issues/5) | Q-05, Q-06, Q-07 |
| RF-07 | Progreso local/repetición y, por V3-01, historial educativo local derivado | D-012, D-020 | [#5](https://github.com/silverberdi/multiplo/issues/5), [#42](https://github.com/silverberdi/multiplo/issues/42) | Q-08, Q-13–Q-19 |
| RF-08 | Recompensas y cierre positivo | D-006, D-008 | [#6](https://github.com/silverberdi/multiplo/issues/6) | Q-05–Q-07 |
| RF-09 | PWA cuando soporte exista | D-014 | [#1](https://github.com/silverberdi/multiplo/issues/1) | Q-11 |

## 4. Requisitos no funcionales
| ID | Restricción | Issues | Validación |
|---|---|---|---|
| RNF-01 | Web responsive: celular, tablet y PC, toque/clic | #1, #7 | Q-10 |
| RNF-02 | Voz degradable a texto; audio no bloqueante | #2, #7 | Q-09 |
| RNF-03 | Privacidad de línea base V3-01; evolución D-PIL-02/03/04 con autorización separada y aislamiento | #1–#7, #42 | Q-12–Q-19 |
| RNF-04 | Stack estático ligero, sin backend propio ni IA; API común autorizada | #1–#7 | Inspección de dependencias |
| RNF-05 | Reglas matemáticas correctas | #3, #4, #5, #7 | Q-02–Q-07 |
| RNF-06 | Persistencia local e historial separado de `multiplo_progression_v1`; sincronización voluntaria #4 | #5, #7, #42 | Q-08, Q-13–Q-19 |
| RNF-07 | Controles grandes, texto breve, feedback no dependiente solo de color | #1, #2, #7 | Q-01, Q-10 |

La implementación de Request #20 añade la preparación reproducible de Fola v1.1.0, sin versionar sus WAV; la evidencia publicada del ZIP se conserva en las tareas OpenSpec y no se considera por sí sola evidencia de candidate SHA.

## 5. Activos ya disponibles
| Recurso | Issues consumidores |
|---|---|
| [Estrella normal](../assets/mascot/normal.svg) | #1, #2, #5 |
| [Estrella hablando](../assets/mascot/hablando.svg) | #2, #3 |
| [Estrella pensando](../assets/mascot/pensando.svg) | #2, #4 |
| [Estrella celebrando](../assets/mascot/celebrando.svg) | #2, #4, #6 |
| [Manzana](../assets/objects/manzana.svg) | #3, #4 |
| [Estrella premio](../assets/icons/estrella-premio.svg) | #1, #5, #6 |
| [Acierto](../assets/audio/acierto.wav), [Intento](../assets/audio/intento.wav), [Celebración](../assets/audio/celebracion.wav), [Clic](../assets/audio/clic.wav) | #2, #4, #6 |
| [Paleta y tipografías](ASSETS.md) | #1, #2, #7 |

## 6. Comprobación de cobertura para un agente
Para cada propuesta OpenSpec:
1. Identificar el issue y uno o más RF/RNF relacionados.
2. Verificar decisiones D aplicables.
3. Referenciar los activos existentes cuando resuelven la necesidad.
4. Formular escenarios Gherkin para cada comportamiento observable.
5. Asegurar que no modifica silenciosamente los invariantes del modelo pedagógico.
6. Mantener las especificaciones canónicas de OpenSpec alineadas al comportamiento **efectivamente implementado**; no declararlas cumplidas solo por haber escrito estos documentos.

**Fuentes principales:** [PRODUCT_VISION.md](PRODUCT_VISION.md), [MVP.md](MVP.md), [LEARNING_MODEL.md](LEARNING_MODEL.md), [QUALITY_AND_VALIDATION.md](QUALITY_AND_VALIDATION.md).

## 7. V3-03 (#44): integración y operación opcional

| Resultado | Implementación/operación | Evidencia requerida |
|---|---|---|
| Outbox agregada apagada y separada | `js/metrics-outbox.js`, `js/app.js`, IndexedDB `multiplo_metrics_outbox_v1` | E2E en navegador, dos contextos, reintento estable y ausencia de envío al estar apagada |
| Pages allowlisted | `scripts/build-pages-artifact.mjs`, `.github/workflows/deploy.yaml` | Inventario de `dist/pages`, manifest/CNAME/iconos y assets Fola; SHA inmutable del workflow |
| Worker/D1 aislado | `metrics/`, `.github/workflows/metrics-pr.yml` | CI local sintética con persistencia y deduplicación D1 |
| Operación productiva | workflows manuales protegidos; gates en [`metrics/OPERATIONS.md`](../metrics/OPERATIONS.md) | Environment/roles/bindings/route revisados en GitHub y Cloudflare antes de usar; no consta como verificado por el código local |
| Informe mensual | `metrics/queries/monthly.sql`, `scripts/generate-monthly-report.mjs` | fixture sintético, periodo vacío, CSV/Markdown y fuentes/delimitaciones explícitas |

La preparación de pipelines y tooling no equivale a despliegue productivo, autorización de privacidad ni transmisión real.

## Request #4 — progreso voluntario

| Requisito/scenario | Implementación | Prueba local |
|---|---|---|
| Cliente, UUID, versiones, estados y privacidad | `js/progress-sync.js` | `tests/progress-sync.test.js` |
| Namespaces, outbox, migración e idempotencia | `createProgressOutbox`, `migrateHistoryToEvents` | aislamiento, JSON corrupto y agregados |
| Importación parcial y límites | `validateImport`, `importEvents` | lote de 100, bytes y `consent:true` |
| Fallos, conflicto y respuestas atrasadas | `createProgressController` | transporte mock y cambio A/B |
| Checkpoint contractual | `createCheckpointStore`, cliente API | contexto y preservación local |
| UI adulta sin bloquear invitado | `index.html`, `js/app.js` | `tests/progress-sync-e2e.test.js` |
| Brecha GET histórico | No se descarga ni reconstruye historial; solo resumen y pendientes | limitación registrada |

## Evidencia M01 — Issue #10

| Requisito | Implementación | Prueba local |
|---|---|---|
| Catálogo versionado, IDs estables, 100 parejas y objetivos no ejecutables | `js/world-catalog.js`, `js/progression.js`, `js/question-engine.js` | `tests/world-catalog.test.js`, `tests/v12-change.test.js` |
| Solo mundos habilitados llegan a UI/publicación | `getEnabledWorlds`, `getEnabledLevels`, `getPublishableWorlds` | fixture `world-2 enabled=false` y `tests/e2e-browser.test.js` |
| Ronda, progresión, fallback y responsive | consumidores existentes de `js/app.js` y `js/progression.js` | `npm test`, `npm run test:e2e` |

La evidencia de build y assets Fola queda condicionada a la caché/ZIP autorizado; QA local no descarga recursos públicos.
## Issue #17 — sesiones recuperables

| Requisito | Implementación | Prueba Apply local |
|---|---|---|
| Plan versionado, fases, checkpoint namespaced y `state` acotado | `js/session-recovery.js`, `js/progress-sync.js` | `tests/session-recovery.test.js` |
| Recuperación antes de interrupción, salida terminal e idempotencia | `js/session-recovery.js`, `js/learning-history.js`, `js/app.js` | `tests/session-recovery.test.js`, `tests/session-recovery-e2e.test.js` |
| Reloj monotónico y degradación de storage/audio sin bloqueo | `js/session-recovery.js`, `js/app.js` | `tests/session-recovery.test.js`, regresiones `npm test` |
| Responsive, namespaces aislados y ausencia de tráfico público | `js/app.js` | `tests/session-recovery-e2e.test.js` |

## Issue #51 / A01 — continuidad automática y recuperación

| Comportamiento | Implementación | Evidencia local |
|---|---|---|
| Checkpoint único, versionado, namespaced, plan fuera de `state`, terminalidad y fallback | `js/session-recovery.js`, `js/progress-sync.js` | `tests/request-51-continuity.test.js`, `tests/session-recovery.test.js` |
| Commit por transición y último intento al ocultar/cerrar | `js/session-recovery.js`, `js/app.js` | `tests/request-51-continuity.test.js`, `tests/session-recovery-e2e.test.js` |
| Aislamiento de invitado/perfiles y descarte de respuestas tardías | `js/auth-context.js`, `js/app.js`, `js/progress-sync.js` | `tests/auth-unit.test.js`, `tests/progress-sync.test.js` |
| Migración conservadora, respaldo e idempotencia | `js/progress-sync.js` | `tests/request-51-continuity.test.js` |
| Outbox autorizable, deduplicada y UUID canónico para API | `js/progress-sync.js` | `tests/request-51-continuity.test.js`, `tests/progress-sync.test.js` |
| Entrada infantil invitada y área adulta separada | `index.html`, `js/app.js`, `js/auth-feedback.js` | `tests/e2e-browser.test.js`, `tests/auth-unit.test.js` |

La validación del Change usa únicamente mocks, servidor local, datos sintéticos y bloqueo de red externa. No incluye audio nuevo, Pages/DNS/proxy/workflows, backend, datos infantiles reales ni despliegue.

### Issue #51 / A01 — cierre Apply

La regresión completa `npm test` terminó con exit 0 (185 passed, 34 skipped, 0 failed). La E2E de publicación se omite de forma explícita cuando no existe `dist/pages`, porque el paquete Fola inmutable requerido para `npm run build:pages` no está disponible localmente; no se fabrican audios ni se descarga una release durante QA. `openspec validate --specs --strict --json` terminó con 23/23 specs válidas. `npm run test:unit` y `npm run test:e2e` conservaron la evidencia previa de exit 0 (87 y 32 pruebas, respectivamente).

La verificación de alcance no encontró cambios en Pages, DNS, proxy, workflows, backend, audio, despliegue ni issues #52–#61. La preparación usa exclusivamente mocks locales, datos sintéticos y bloqueo de solicitudes públicas.

La evidencia es específica del worktree candidato y es Apply técnico; no certifica Verify, revisión independiente, PR, publicación ni despliegue.

## Request #18 — retos opcionales de transición

| Requisito / escenario | Implementación | Evidencia Apply local |
|---|---|---|
| Oferta voluntaria, omisión, abandono, reintento y ayuda sin sanción | `js/app.js`, `index.html`, `js/optional-transition-challenges.js` | `tests/optional-transition-challenges-e2e.test.js` |
| Plan determinista compuesto y orientación `a×b`, sin tabla 11 | `js/optional-transition-challenges.js`, `js/world-catalog.js` | `tests/optional-transition-challenges.test.js` |
| Checkpoint separado, recuperación y fallback en memoria | `createTransitionStore`, `createTransitionCoordinator` | `tests/optional-transition-challenges.test.js`, E2E local |
| Aislamiento de estrellas, rondas, dominio, historial y desbloqueos | coordinador sin writers de progresión; API de app | snapshot antes/después en E2E y test unitario |
| Demostración contextual, texto/Fola fallback y controles accesibles | `index.html`, `js/app.js`, `css/styles.css` | E2E con ayuda, Enter y viewport 360px |
| Tabla 10, casos negativos y ausencia de red pública | catálogo habilitado y límite explícito | test unitario de tabla 10; E2E con requests externos bloqueados |

La matriz y esta evidencia describen Apply del worktree; no certifican Verify independiente, PR, publicación ni despliegue.
# Request #59 — resolución y selector de idioma

| Resultado | Implementación | Evidencia local |
|---|---|---|
| Resolver determinista, alias y fallback | `js/i18n-contract.js` | `tests/request-59-language-selector.test.js` |
| Estado lógico/efectivo y fixtures ES/PT/EN | `js/i18n-contract.js`, `tests/fixtures/i18n-contract-fixtures.js` | pruebas de completitud y regresión i18n |
| Selector accesible compartido | `js/i18n-contract.js`, `js/app.js`, `index.html`, `css/styles.css` | `tests/request-59-language-selector-e2e.test.js` |
| Preferencia aislada sin mutar checkpoints | `js/i18n-contract.js` | prueba de namespaces y `tests/session-recovery*.test.js` |
| Privacidad, FIFO y límites editoriales | `docs/I18N_CONTRACT.md` | revisión de diff, tests sin red |

# Request #67 — diccionario e integración de textos `pt-BR`

| Requisito / escenario | Implementación | Evidencia local |
|---|---|---|
| Inventario, catálogo completo, glosario, matemática, plurales y activación controlada | `js/i18n-contract.js`, `js/i18n-inventory.js`, `js/editorial-contract.js` | `tests/request-67-portuguese-editorial.test.js` |
| Integración UI, invitado, enlace de familias, identidad y fallback | `js/app.js`, `js/auth-feedback.js` | `tests/request-67-portuguese-editorial-e2e.test.js` |
| Matriz portuguesa y TSV con columnas independientes | `js/editorial-contract.js`, `docs/EDITORIAL_VOICE_MATRIX.md` | test unitario PT con fixture sintético, red externa bloqueada |
| Continuidad ES → PT → ES sin mutar identidad sintética | runtime i18n y namespaces existentes | test unitario de continuidad, E2E local |
| Responsive 360 px, tablet, escritorio, foco y accesibilidad | `js/app.js`, selector existente | E2E local Request #67 |

# Request #71 — asociación de eventos de aventura a locución

| Requisito / escenario | Implementación | Evidencia local |
|---|---|---|
| Inventario observable posterior a #70 y matriz `event/template/locale/id/text/context/status` | `js/editorial-contract.js`, `docs/EDITORIAL_VOICE_MATRIX.md` | `tests/request-71-editorial-voice-mapping.test.js` |
| Resolución contra contratos i18n, catálogo Fola y fixture TSV sintético | `validateAdventureVoiceMapping()`, `tests/fixtures/adventure-editorial-mapping.js` | unitarias Request #71, red externa bloqueada |
| Discrepancias concretas, fallo TSV con URL exacta y extensión optativa de #74 | `recordAdventureDiscrepancy()`, `recordTsvAccess()`, `ADVENTURE_MAPPING_EXTENSION` | unitarias Request #71 |
| Fallback textual, navegación invitada y reutilización del único consumidor Fola | `js/star-guide.js` | E2E local Request #71; regresiones de #69/#70 |
| Teclado/toque/clic, viewports 360/768/1280 y ausencia de tráfico externo | executor browser local | `tests/request-71-editorial-voice-mapping-e2e.test.js` |

La evidencia de Request #71 es de Apply local: no declara audio producido, transporte MP3, PR fusionado, publicación, despliegue ni implementación de #74/#75–78.

# Request #82 — QA de accesibilidad, experiencia y regresiones

| Escenario | Implementación/evidencia local | Estado |
|---|---|---|
| Dependencia #81 integrada y alcance limitado | `tests/fixtures/request-82-qa.js`, historial `ac9be6f` | Cubierto |
| Inicio, actividad, transición, vestuario y responsive 360/768/1280 | `tests/request-82-qa-e2e.test.js` | Cubierto |
| Teclado, toque equivalente, foco, overflow y controles visibles | `tests/request-82-qa-e2e.test.js` | Cubierto |
| Mute, ausencia, URL inválida, rechazo y repetición explícita | `tests/request-82-qa.test.js`, `tests/request-82-qa-e2e.test.js` | Cubierto |
| Recuperación, invitado, perfiles y recompensas idempotentes | `tests/request-81-persistence-privacy.test.js`, `tests/request-82-qa.test.js` | Cubierto |
| `es-419`, `pt-BR`, `en-US` y texto equivalente | `tests/request-82-qa.test.js` | Cubierto |
| Certificación audible con clips reales | No hay clips reales en el worktree; no se fabrican | Pendiente |
| Observación infantil consentida | Seguimiento humano posterior, fuera del gate técnico | Pendiente |

La evidencia es local, sintética y con red externa bloqueada. No incluye #83–#85, #11, inventario de 1.923 MP3, TSV/Drive, producción, despliegue o infraestructura.

# Request #83 — QA trilingüe es-419

El Change `req-83-20-qa-trilingue-espanol-es-419` sustituye únicamente el fragmento de QA de #61 posterior a la integración de #82. La dependencia local queda fijada por el merge de implementación `9681ecc`, el merge de cierre `3330f9f` y la documentación `2740984`; no reabre #53 ni ejecuta incrementos posteriores.

La cobertura de #83 está implementada en `tests/fixtures/request-83-qa.js`, `tests/request-83-qa.test.js` y `tests/request-83-qa-e2e.test.js`, con `npm run test:req83:unit` y `npm run test:req83:e2e`. Comprueba los tres locales autorizados (`es-419`, `pt-BR`, `en-US`), claves/parámetros/pluralización, `lang`, matemática dirigida `a×b`, fases/familias, invitado/perfiles sintéticos, responsive/foco/teclado/toque, mute/autoplay/offline y diagnóstico de audio.

La red externa queda bloqueada en los harnesses; TSV y MP3 son fixtures independientes. La evidencia de audio es local y negativa/diagnóstica: no descarga, produce, sintetiza, transcribe, reimporta ni vuelve a contar los 1.923 MP3. Transporte real, producción, lector físico, dispositivo físico y observación infantil no se ejecutan y no se certifican.

## Gherkin de #83

- **DADO** el merge local de #82 y fixtures sintéticos de los tres locales
  **CUANDO** se recorre la aplicación en Chromium local a 360 px, tablet y escritorio
  **ENTONCES** `lang`, textos, foco, controles, fases y juego invitado permanecen funcionales sin solicitudes externas.
- **DADO** un clip ausente, inválido, corrupto, rechazado o una red bloqueada
  **CUANDO** se reproduce o repite con gesto explícito
  **ENTONCES** el texto equivalente y la navegación continúan, sin reintentos agresivos ni sustitución de locale, registrando `audio_id`, locale, URL cuando exista y error.

# Request #84 — QA independiente trilingüe `pt-BR`

El Change `req-84-21-qa-trilingue-portugues-pt-br` depende del merge local de #83 (`e5ec39f`) y su merge de cierre (`146155b`). Ejecuta únicamente el fragmento autorizado de QA de #61 para `pt-BR`; no reabre #53, no repite el QA `es-419` y no declara incrementos futuros.

| Requisito / escenario | Implementación | Evidencia local |
|---|---|---|
| Dependencia FIFO, vistas, eventos, fases, familias, perfiles y gestos | `tests/fixtures/request-84-qa.js` | `tests/request-84-qa.test.js` |
| Claves, parámetros, `lang`, texto portugués y rechazo de mezcla/audio cruzado | fixture y validadores Request #84 | unitarias Request #84 |
| Invitado, matemática `a×b`, accesibilidad y continuidad | contratos existentes y fixture sintética | unitarias + E2E Request #84 |
| Responsive 360/768/1280, teclado, toque, árbol DOM accesible y overflow | `tests/request-84-qa-e2e.test.js` | Chromium local |
| Mute, offline, autoplay, clip ausente y diagnóstico sin reintentos agresivos | `NarrationAudioPlayer` + mocks locales | unitarias + E2E Request #84 |
| TSV/MP3 independientes e inventario aprobado | fixtures locales de un registro; inventario no recontado | assertions y dictamen |

## Gherkin de #84

- **DADO** #83 integrado y fixtures locales sintéticos
  **CUANDO** se ejecuta la matriz en Chromium local para `pt-BR`
  **ENTONCES** solo se valida ese locale en 360 px, tablet y escritorio, con invitado, teclado/toque, foco, `lang` y sin solicitudes externas.
- **DADO** una clave ausente, una cadena mezclada o un `audio_id` de otro locale
  **CUANDO** se valida el recorrido portugués
  **ENTONCES** falla cerrado con vista, clave/ID, locale y error, sin sustitución silenciosa.
- **DADO** un clip ausente, inválido, rechazado, offline o una red bloqueada
  **CUANDO** el jugador continúa
  **ENTONCES** conserva texto portugués, controles y navegación, registra el diagnóstico exacto y no reintenta agresivamente.

La evidencia de #84 es local, sintética y con red externa bloqueada. No descarga, reimporta, produce, sintetiza, transcribe, sustituye ni vuelve a contar los 1.923 MP3; no audita transporte real, no usa TSV/Drive/API pública, no despliega y no certifica producción, aprendizaje, audio audible completo, lector físico u observación infantil.

## Request #85 — QA independiente inglesa `en-US`

El Change `req-85-22-qa-trilingue-ingles-en-us` depende del merge de implementación de #84 (`968f97d`) y su merge de cierre/documentación (`c431da3`). Ejecuta únicamente el fragmento autorizado de QA de #61 para `en-US`; no repite `es-419`/`pt-BR`, no reabre #53 ni ejecuta incrementos posteriores.

| Requisito / escenario | Implementación | Evidencia local |
|---|---|---|
| Dependencia FIFO, vistas, eventos, fases, familias, perfiles y gestos | `tests/fixtures/request-85-qa.js` | `tests/request-85-qa.test.js` |
| Claves, parámetros, `lang`, texto inglés y rechazo de mezcla/audio cruzado | fixture y validadores Request #85 | unitarias Request #85 |
| Invitado, matemática `a×b`, accesibilidad y continuidad | contratos existentes y fixture sintética | unitarias + E2E Request #85 |
| Responsive 360/768/1280, teclado, toque, árbol accesible y overflow | `tests/request-85-qa-e2e.test.js` | Chromium local |
| Mute, offline, autoplay, clip ausente y diagnóstico sin reintentos agresivos | `NarrationAudioPlayer` + mocks locales | unitarias + E2E Request #85 |
| TSV/MP3 independientes e inventario aprobado | fixtures locales de un registro; inventario no recontado | assertions y dictamen |

## Gherkin de #85

- **DADO** #84 integrado y fixtures locales sintéticos **CUANDO** se ejecuta la matriz en Chromium local para `en-US` **ENTONCES** solo se valida ese locale en 360 px, tablet y escritorio, con invitado, teclado/toque, foco, `lang` y sin solicitudes externas.
- **DADO** una clave ausente, una cadena mezclada o un `audio_id` de otro locale **CUANDO** se valida el recorrido inglés **ENTONCES** falla cerrado con vista, clave/ID, locale y error, sin sustitución silenciosa.
- **DADO** un clip ausente, inválido, rechazado, offline o una red bloqueada **CUANDO** el jugador continúa **ENTONCES** conserva texto inglés, controles y navegación, registra el diagnóstico exacto y no reintenta agresivamente.

La evidencia de #85 es local, sintética y con red externa bloqueada. No descarga, reimporta, produce, sintetiza, transcribe, sustituye ni vuelve a contar los 1.923 MP3; no audita transporte real, no usa TSV/Drive/API pública, no despliega y no certifica producción, aprendizaje, audio audible completo, lector físico u observación infantil.

## Request #86 — aceptación integral y cambio de idioma

| Escenario | Implementación/evidencia local |
|---|---|
| #85 integrado, fixtures sintéticos aislados y sin red | `tests/fixtures/request-86-qa.js`, `tests/request-86-qa.test.js` |
| Preferencia manual, navegador, locales autorizados y fallback `en-US` | `resolveRequest86Locale()`, `tests/request-86-qa.test.js` |
| Cambio dinámico, recarga y conservación de progreso/evaluación | `js/app.js`, `tests/request-86-qa-e2e.test.js` |
| Cancelación de audio, ausencia/rechazo, texto equivalente y no reintento | `NarrationAudioPlayer`, fixture controlable y E2E local |
| Dictámenes por locale, propagación `NO APTO` y cobertura insuficiente | `consolidateRequest86Verdicts()`, `buildRequest86Report()` |
| Defectos separados por acceso, catálogo y TSV independiente | `recordRequest86Defect()`, `recordRequest86TsvEvidence()` |

### Gherkin de #86

- **DADO** el mismo perfil sintético con progreso, evaluación y preferencia **CUANDO** cambia el idioma y se recarga en Chromium local **ENTONCES** el namespace, el progreso, la evaluación y la preferencia permanecen idénticos, y solo cambia el contenido localizado.
- **DADO** un audio anterior en reproducción o pendiente **CUANDO** cambia el locale o se inicia otra reproducción **ENTONCES** la solicitud anterior se cancela, no se solapan audios y el texto del locale activo mantiene la navegación.
- **DADO** dictámenes independientes de #83, #84 y #85 **CUANDO** se consolida #86 **ENTONCES** se conserva un resultado por locale, cualquier `NO APTO` propaga la conclusión global y los faltantes no se presentan como cobertura.

La evidencia de #86 usa solo servidor Chromium local, mocks, fixtures sintéticos y bloqueo de solicitudes externas. No reimporta ni reaudita el lote aprobado de 1.923 MP3, no descarga TSV/MP3, no despliega, no usa datos infantiles reales y no declara eficacia clínica/pedagógica.

## Request #135 — Resolver la primera multiplicación de la aventura

| Requisito / escenario | Implementación y prueba | Estado Apply |
|---|---|---|
| Plan nuevo, `warming` índice 0, tabla activa, opciones deterministas y planes históricos intactos | `js/activity-catalog.js`, `js/adventure-orchestrator.js`, `tests/adventure-orchestration.test.js` | Cubierto localmente |
| Tarjeta única, bloqueo, error reintentable, acierto y avance único | `js/app.js`, `index.html`, `tests/adventure-orchestration-e2e.test.js` | Cubierto localmente |
| Catálogo `es-419`, `pt-BR`, `en-US`, parámetros y feedback sin solución prematura | `js/i18n-contract.js`, `js/i18n-inventory.js`, `tests/i18n-contract.test.js` | Cubierto localmente |
| Botones nativos, región `aria-live`, teclado y 360/768/1280 sin overflow | `js/app.js`, `css/styles.css`, `tests/adventure-orchestration-e2e.test.js` | Cubierto localmente |
| Red externa bloqueada y base opcional | `tests/adventure-orchestration-e2e.test.js`, `tests/staging-smoke-e2e.test.js` | Cubierto localmente |

Gherkin aplicado: **DADO** un invitado con aventura nueva, **CUANDO** intenta continuar, se equivoca, acierta y responde después del acierto, **ENTONCES** permanece bloqueado hasta el acierto, conserva operación/opciones, anuncia reintento sin solución, bloquea respuestas tras acertar y avanza una sola vez. La evidencia previa a PR1 es local, sintética y con Chromium; no se modifica la spec canónica durante Apply.

`POST_PR1_E2E_PENDING`: ejecutar `e2e-staging` después del merge de PR1 contra el SHA exacto probado por el workflow, usando `MULTIPLO_STAGING_URL` y cuentas sintéticas documentadas. No se despliega manualmente ni se declara esta evidencia en Apply.

## Request #143 / B07 — encontrar una operación y relacionar grupos (H-PED-03)

| Requisito / escenario | Implementación | Evidencia local prevista/ejecutada |
|---|---|---|
| Contrato de payload B07, catálogo español, grados y alternativa accesible | `js/multiplication-representation-activity.js`, `js/activity-catalog.js` | `tests/request-143-b07.test.js` |
| Generación determinista, factores 1–10 y solución única sin conmutada ambigua | `js/multiplication-representation-activity.js` | `tests/request-143-b07.test.js` |
| Integración con Aventura, error/reintento, acierto y avance único | `js/adventure-orchestrator.js`, `js/app.js` | `tests/request-143-b07.test.js`, `tests/request-143-b07-e2e.test.js` |
| Clic, toque, teclado, foco, texto equivalente y viewport 360 px | `js/app.js` y controles nativos existentes | `tests/request-143-b07-e2e.test.js` |
| Regresión de template-1, rondas clásicas, persistencia/API e históricos | frontera #136 y payload versionado; sin cambios remotos | `tests/adventure-product-activity.test.js`, `tests/request-142-b06.test.js` y regresión local |

Gherkin aplicado: **DADO** una tarjeta B07 con objetivo y opciones visibles, **CUANDO** el niño elige una opción incompatible, **ENTONCES** la actividad conserva sus grupos, muestra reintento y `Continuar` permanece bloqueado; **CUANDO** elige la opción dirigida válida, **ENTONCES** confirma sin pedir el producto y permite un único avance.

La validación Apply usa servidor local, datos sintéticos, Chromium/Puppeteer y bloqueo de red. `MULTIPLO_STAGING_URL` queda reservado para CI posterior a PR1; no se contactan GitHub Pages, `https://api.pilopia.com` ni staging LAN en Apply.

## Request #161 — QA local: incluir suites de persistencia (#81) y QA trilingüe (#84–#86) (`H-QA-02`, `H-QA-03`)

| Hallazgo / requisito | Implementación y pruebas | Evidencia local |
|---|---|---|
| `H-QA-02`: inclusión de #81 y #84–#86 en `npm run test:unit` y `npm run test:e2e` (junto a #82–#83) con `--test-concurrency=1`, trazabilidad en log y propagación de fallos | `package.json` (`test:unit`, `test:e2e`), `tests/request-161-h01-qa-local.test.js` | `npm run test:unit`, `npm run test:e2e` |
| `H-QA-03`: separación explícita entre pruebas sintéticas con fixtures/mocks y aceptación del artefacto real (voz real y tres recorridos reales), sin presentar fixtures como dictamen | `docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md`, `tests/request-161-h01-qa-local.test.js` | Validación documental y contractual |

## Request #162 — QA infantil de Aventura, accesibilidad, responsive y staging (`H-UX-01`, `H-UX-03`, `H-UX-04`, `H-PERSIST-01`, `H-QA-04`)

| Hallazgo / requisito | Implementación y pruebas | Evidencia local |
|---|---|---|
| `H-UX-01`: entrada infantil clara desde `Inicio`/`Jugar` y recorrido por `calentamiento`, `entrenamiento` y `estiramiento` (responder, fallar, reintentar, ayuda y omisión solo de reto opcional) | `tests/request-162-h02-e2e.test.js`, `tests/request-162-h02-helpers.js` | `npm run test:req162:e2e`, `npm run test:e2e` |
| `H-UX-03`: validación responsive en `360×800`, `768×1024` y `1280×800` sin desbordamiento horizontal ni controles ocultos/recortados | `tests/request-162-h02-e2e.test.js`, `tests/request-162-h02.test.js` | `npm run test:req162:unit`, `npm run test:req162:e2e` |
| `H-UX-04`: recorrido completo por teclado con foco observable, nombres accesibles en controles esenciales y diagnóstico `NO APTO` con captura ante fallo | `tests/request-162-h02-e2e.test.js`, `tests/request-162-h02.test.js` | `npm run test:req162:e2e` |
| `H-PERSIST-01`: recarga en estado parcial conservando fase/índice sin duplicar evidencia ni interacciones | `tests/request-162-h02-e2e.test.js` | `npm run test:req162:e2e` |
| `H-QA-04`: prueba negativa reproducible, evidencias locales con SHA-256 y aislamiento pre-PR1 (local) vs. `MULTIPLO_STAGING_URL` (`test:req162:e2e:staging` / `test:e2e:staging`) | `package.json`, `tests/request-162-h02.test.js`, `tests/request-162-h02-e2e.test.js`, `docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md` | `npm run test:unit`, `npm run test:e2e` |

Dependencias trazadas: `#149`–`#152`, `#159`–`#160`. No modifica `.github/workflows/*`, GitHub Pages, DNS ni `https://api.pilopia.com`. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.
| Preservación de `.github/workflows/*` e infraestructura sin llamadas remotas | Sin cambios en `.github/workflows/*` | `git diff --stat` y red externa bloqueada en E2E |

## Request #163 — Gate H03 de QA de audio: paquete único y reproducción audible real (`H-AUDIO-01`, `H-QA-05`)

| Hallazgo / requisito | Implementación y pruebas | Evidencia local |
|---|---|---|
| `H-AUDIO-01` (paquete único): validar 1.923 MP3 (`641` por `es-419`, `pt-BR`, `en-US`), manifiestos raíz y por locale, rutas relativas, `audio_id`s, 4 WAV de efectos separados y rechazo de WAV históricos Fola o fixtures | `tests/request-163-h03-audio-qa-helpers.js`, `tests/request-163-h03-audio-qa.test.js`, `tests/request-163-h03-audio-qa-e2e.test.js` | `npm run test:req163:unit`, `npm run test:req163:e2e` |
| `H-AUDIO-01` (reproducción audible real y opciones sin narración): recorrido por UI normal (`Inicio`/`Jugar` -> `Aventura` y `#language-selector-header select.language-selector`) sin llamadas internas, verificando decodificación y reproducción audible real para `entry` (`phase:warming`), `instruction` (`activity:*`) y `feedback` (`feedback:retry` / `feedback:success`) en los 3 locales, y `0` narraciones en `[data-answer]` | `tests/request-163-h03-audio-qa-e2e.test.js`, `tests/request-163-h03-audio-qa-helpers.js` | `npm run test:req163:e2e`, `npm run test:e2e` |
| `H-QA-05` (pruebas negativa/positiva, aislamiento de red y scripts): rechazo `NO APTO` ante HTTP 200 sin reproducción audible o clip 404, capturas con SHA-256 en `os.tmpdir()`, integración en `package.json` (`test:req163:unit`, `test:req163:e2e`, `test:req163:e2e:staging`, `test:unit`, `test:e2e`, `test:e2e:staging`) y separación pre-PR1 vs. `MULTIPLO_STAGING_URL` | `package.json`, `docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md`, `tests/request-163-h03-audio-qa.test.js`, `tests/request-163-h03-audio-qa-e2e.test.js` | `npm run test:unit`, `npm run test:req163:e2e` |

Dependencias trazadas: `#157`, `#158`, `#159`, `#162`. No modifica `.github/workflows/*`, GitHub Pages, DNS ni `https://api.pilopia.com`. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

## Request #164 — Gate H04 de QA de aceptación integral: matriz 9 combinaciones y tres dictámenes por idioma (`H-QA-01`, `H-QA-03`, `H-PROCESO-01`)

| Criterio / Hallazgo | Prueba | Evidencia | Dictamen |
|---|---|---|---|
| `H-QA-01`: recorrido en navegador real desde entrada normal de UI de las 9 combinaciones (`niño`, `familia`, `colegio` × `es-419`, `pt-BR`, `en-US`) con cuentas sintéticas (`docs/staging-test-accounts.md`) | `tests/request-164-h04-acceptance-e2e.test.js` (`npm run test:req164:e2e`, `npm run test:req164:e2e:staging`) | 9 capturas con SHA-256 en `os.tmpdir()` + traza de comandos y SHA candidato | `APTO` local pre-PR1 (`e2e-staging` post-PR1) |
| `H-QA-03`: matriz `criterio → prueba → evidencia → dictamen`, tres dictámenes independientes (`es-419`, `pt-BR`, `en-US`) + dictamen global ligados al mismo SHA candidato y SHA/versión de API staging (`Pilopia/pilopia-api#62`, `#63`, `#64`, `#65`) | `tests/request-164-h04-acceptance-helpers.js`, `tests/request-164-h04-acceptance.test.js` (`npm run test:req164:unit`) | Pruebas positivas y negativas reproducibles (combinación faltante, desajuste de SHA, credencial no sintética) | `APTO` |
| `H-PROCESO-01`: verificación real de `/api/v1/health/ready` y rutas de auth/CSRF/perfiles/progreso en staging sin sustituir rutas faltantes con mocks, y aislamiento pre-PR1 vs. `MULTIPLO_STAGING_URL` | `verifyStagingApiRoutes()`, `evaluateApiRoutesReport()`, `package.json`, `docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md` | Prueba negativa `health/ready=200` + ruta `404` -> `NO APTO / BLOQUEADO`; `git diff --name-only` sin `.github/workflows/*` | `APTO` |

Dependencias trazadas: `#153`, `#154`, `#155`, `#161`, `#162`, `#163`. Evidencia cruzada de servidor: `Pilopia/pilopia-api#62`, `#63`, `#64`, `#65`. No modifica `.github/workflows/*`, GitHub Pages, DNS, proxy ni infraestructura. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

- **Gherkin aplicado (`H-QA-02`):** **DADO** los scripts `npm run test:unit` y `npm run test:e2e` en `package.json`, **CUANDO** se ejecutan localmente con red externa bloqueada, **ENTONCES** ejecutan explícitamente las suites de `#81` y `#82–#86` (incluyendo `#84–#86`), registran los archivos en el log y propagan código de salida distinto de cero ante cualquier fallo.
- **Gherkin aplicado (`H-QA-03`):** **DADO** que las suites de `#81` y `#82–#86` operan con fixtures sintéticos, mocks locales y red bloqueada, **CUANDO** se reporta su resultado en verde, **ENTONCES** se clasifica explícitamente como evidencia sintética; un fixture en verde **no emite dictamen** de aceptación real de **voz real** ni de **tres recorridos reales** sobre el artefacto.
