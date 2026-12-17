# Tasks

## 1. Helpers de auditoría de paquete y telemetría de reproducción audible

- [x] 1.1 Crear `tests/request-163-h03-audio-qa-helpers.js` con el validador del paquete único (1.923 MP3 = 641 por `es-419`, `pt-BR`, `en-US`, manifiesto raíz y por locale, rutas relativas, `audio_id`s, separación de 4 WAV de efectos y rechazo de WAV históricos Fola), el evaluador de muestras audibles por locale (`entry`, `instruction`, `feedback`, prohibición de narración en opciones y veredicto `NO APTO` ante solicitud sin reproducción audible) y el validador de scripts de `package.json`; verificar con `node --test tests/request-163-h03-audio-qa.test.js`.
- [x] 1.2 Implementar en `tests/request-163-h03-audio-qa.test.js` las pruebas unitarias/contractuales negativas (WAV histórico en Aventura, clip ausente, solicitud HTTP 200 sin decodificación/reproducción audible comprobable, narración en opciones y contrato incompleto en `package.json`) y positivas (paquete válido y evaluación completa en los 3 locales); verificar que `npm run test:req163:unit` pasa.

## 2. Suite E2E de caja negra sobre paquete único y los tres idiomas

- [x] 2.1 Implementar `tests/request-163-h03-audio-qa-e2e.test.js` en Chromium/Puppeteer que en modo local construya/valide y sirva el paquete único `dist/pages` (y en modo staging use `MULTIPLO_STAGING_URL`), con bloqueo estricto de red externa (sin tráfico a `192.168.0.194` en local, `localhost` en staging, GitHub Pages ni `https://api.pilopia.com`).
- [x] 2.2 Recorrer desde la entrada normal de UI (`Inicio` / `Jugar` -> `Aventura` y selector de idioma visible `#language-selector-header select.language-selector`) sin llamadas directas a funciones internas para sustituir acciones del niño, registrando inventario, ruta local, `audio_id`, HTTP 200, decodificación (`AudioContext.decodeAudioData` / `readyState >= 2`, `duration > 0`) y reproducción audible real en `es-419`, `pt-BR` y `en-US` para entrada (`phase:warming`), instrucción (`activity:*`) y feedback (`feedback:retry` / `feedback:success`), además de comprobar que las opciones (`[data-answer]`) no disparan narración (`numero_*`).
- [x] 2.3 Incluir en `tests/request-163-h03-audio-qa-e2e.test.js` la prueba negativa reproducible en navegador (clip ausente 404 y/o ejecución sin reproducción audible comprobable rechazando el locale afectado sin sustituirlo por fixture) y la prueba positiva con captura(s) de pantalla del recorrido; verificar que `npm run test:req163:e2e` pasa localmente.

## 3. Integración en package.json, documentación y verificación pre-PR1

- [x] 3.1 Registrar en `package.json` los scripts `test:req163:unit`, `test:req163:e2e` (`env -u MULTIPLO_STAGING_URL`) y `test:req163:e2e:staging` (`MULTIPLO_STAGING_URL`), e incorporar las suites en `test:unit`, `test:e2e` y `test:e2e:staging` sin modificar `.github/workflows/*`; verificar con `npm run test:req163:unit` y `npm run test:req163:e2e`.
- [x] 3.2 Actualizar `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md` documentando el gate H03, la trazabilidad a Request #163, H-AUDIO-01 y H-QA-05 y la separación pre-PR1 vs. `MULTIPLO_STAGING_URL`, y verificar con `npm run test:unit` y `openspec validate "req-163-h03-qa-de-audio-verificar-el-paquete-y-e" --strict`.
