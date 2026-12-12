# Tasks

## 1. Preparación y contrato

- [x] 1.1 Confirmar que el PR de #69 está integrado y que el trabajo permanece en `Pilopia/multiplo`; verificar la dependencia con el estado Git/Change disponible y registrar cualquier bloqueo sin consultar red pública.
- [x] 1.2 Inventariar `js/star-guide.js`, `js/narration-audio-player.js`, `js/app.js`, `index.html`, los catálogos i18n y los fixtures existentes; verificar que no se crea un segundo reproductor, catálogo completo o ruta de infraestructura.

## 2. Estado global y controles accesibles

- [x] 2.1 Implementar o ajustar el mute global persistente reutilizando `multiplo_sound_enabled`; verificar con pruebas unitarias que recarga, cambio de actividad y fallo de almacenamiento no reproducen voz ni efectos y no bloquean el juego (escenarios “Conservar la preferencia local de silencio” y “Mute global durante navegación”).
- [x] 2.2 Actualizar los controles existentes de mute y Repetir para teclado, toque, foco visible, `aria-pressed`, etiqueta, título y estado textual; verificar en `es-419`, `pt-BR` y `en-US` que cada estado se anuncia sin depender de color o sonido.
- [x] 2.3 Mantener consignas, pistas y feedback como texto visible antes, durante y después de cualquier intento de reproducción; verificar con fixtures ausentes, corruptos, silenciados y rechazados que la actividad continúa.

## 3. Repetición, cancelación y efectos

- [x] 3.1 Extender la integración del `NarrationAudioPlayer` para que un autoplay rechazado solo pueda reintentarse tras una activación explícita de Repetir, una vez por gesto, cancelando solicitudes obsoletas; verificar con fixtures que no hay reintentos automáticos, callbacks tardíos ni solapamiento.
- [x] 3.2 Reutilizar únicamente efectos WAV locales ya existentes cuando estén autorizados, aplicando mute y exclusión mutua con la narración; verificar que la ausencia de un efecto produce silencio controlado y no una ruta o archivo inventado.
- [x] 3.3 Conservar la navegación inmediata y la evaluación sin cambios al cancelar voz, repetir o fallar audio; verificar que no cambian pregunta, respuestas, intentos, estrellas, progreso, niveles ni dominio.

## 4. Localización y regresión

- [x] 4.1 Añadir las nuevas etiquetas, ayudas y estados al catálogo local único en `es-419`, `pt-BR` y `en-US`, sin habilitar locales incompletos; verificar claves, locale, origen y texto equivalente con la validación i18n y fixtures sintéticos.
- [x] 4.2 Añadir pruebas unitarias para persistencia, mute, repetición post-autoplay, diagnóstico `audio_id × locale × error`, silencio controlado y no solapamiento; verificar con `npm run test:unit` y conservar las pruebas existentes de #69.
- [x] 4.3 Añadir o ajustar un E2E de Chromium para Inicio → bienvenida → Aprende/Juego que bloquee red externa, simule autoplay rechazado, use teclado/toque, recargue y cambie de actividad; verificar observables de texto, controles, `aria-pressed`, ausencia de audio solapado y continuidad.

## 5. Evidencia y cierre del Change

- [x] 5.1 Ejecutar los checks declarados proporcionales al cambio con fixtures y datos sintéticos: `npm run test:unit`, el E2E específico y `npm run test:e2e` cuando el artefacto local esté preparado; registrar comandos, exit codes y resultados reales sin afirmar PASS por existencia de archivos.
- [x] 5.2 Revisar que el diff no modifica Pages, DNS, proxy, base path, workflows, `https://api.pilopia.com`, otros repositorios, mini me ni recursos de audio; verificar también que no se ejecutaron despliegues ni llamadas externas.
- [x] 5.3 Documentar trazabilidad a Request #70, dependencia #69, escenarios cubiertos, bloqueos concretos y PR requerido; ejecutar el workflow nativo de Verify antes de declarar listo el Change y no declarar #75–78 ni incrementos posteriores.

## Apply evidence

- Request #70; dependency #69 is present in the local merge history at `be47d5e`.
- Scenarios covered: persistent global mute, localized mute/repeat labels and statuses, visible text fallback, explicit retry after rejected autoplay, cancellation/no overlap, local WAV effects, and unchanged question/progression state.
- Checks with exit code 0: `npm run test:unit` (134 tests), `node --test --test-concurrency=1 tests/request-70-accessibility-e2e.test.js` (1 test), `npm run test:e2e` (42 tests).
- No published-version evidence used. No deployment, public navigation, external API call, infrastructure, workflow, or audio asset changes were made.
- Native CLI validation: `openspec validate req-70-07-controles-de-sonido-y-accesibilidad --strict --json` passed (`valid: true`, no issues). This installed `spec-driven` schema has no `verify` artifact/command; the official Verify review was therefore performed against the artifacts, diff, unit suite and E2E suite, with that CLI limitation recorded rather than claiming a nonexistent Verify artifact.
- PR is required for delivery. No #75–78 or later increment was implemented.
