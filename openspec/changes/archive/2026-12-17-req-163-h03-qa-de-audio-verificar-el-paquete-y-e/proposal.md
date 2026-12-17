# Proposal

## Why

Las entregas #157 (empaquetado estático de 1.923 MP3) y #158 (narración editorial en Aventura) verificaron la estructura del build y las solicitudes de red en pruebas unitarias/E2E con llamadas internas de ayuda, pero falta un gate integral de QA de audio (H03, hallazgos H-AUDIO-01 y H-QA-05) que valide el paquete único versionado, compruebe la decodificación y reproducción audible real (sin confundir solicitud HTTP con audio escuchado) en `es-419`, `pt-BR` y `en-US` desde la entrada normal de UI, y verifique que las opciones de respuesta no narran.

## What Changes

- Añadir un gate de QA de audio (`tests/request-163-h03-audio-qa.test.js`, `tests/request-163-h03-audio-qa-e2e.test.js` y utilidades compartidas de verificación/evidencia) sobre el paquete estático único versionado (`dist/pages` en local o `MULTIPLO_STAGING_URL` en `e2e-staging`):
  - Contar los 1.923 MP3 editoriales (641 por locale `es-419`, `pt-BR`, `en-US`), validar el manifiesto raíz y por locale, rutas relativas e `audio_id`s, manteniendo separados los 4 WAV de efectos y rechazando WAV históricos de Fola (`assets/audio/fola/*.wav`).
  - Ejecutar recorrido E2E en Chromium desde la entrada normal de UI (`Inicio` / `Jugar` -> `Aventura` y selector de idioma), sin sustituir acciones del niño por llamadas a funciones internas, registrando muestra audible para **entrada** (`phase:warming`), **instrucción** (`activity:*`) y **feedback** (`feedback:retry` / `feedback:success`) en cada uno de los tres locales.
  - Verificar decodificación y reproducción audible real en el navegador (solicitud local HTTP 200 + `HTMLAudioElement` con `readyState >= 2`, `duration > 0` y progreso/evento de reproducción real, además de verificación de decodificación), distinguiendo solicitud de red de reproducción audible.
  - Verificar que las opciones de respuesta no disparan narración de números ni locuciones de opción.
  - Incluir pruebas negativas reproducibles (WAV histórico en Aventura, clip ausente, ejecución sin reproducción audible comprobable y narración indebida en opciones) que rechazan el locale afectado sin sustituirlo por fixtures, y pruebas positivas con registro de inventario, ruta, `audio_id`, evidencia audible y capturas del recorrido.
- Integrar `test:req163:unit`, `test:req163:e2e` y `test:req163:e2e:staging` en `package.json` y en `test:unit`, `test:e2e` y `test:e2e:staging` con soporte para `MULTIPLO_STAGING_URL` y bloqueo estricto de red externa.
- Actualizar `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md` con la trazabilidad a #163 (H03), H-AUDIO-01 y H-QA-05.

## Capabilities

### New Capabilities
- `audio-package-playback-qa`: Gate de QA de audio sobre el paquete único versionado (conteo de 1.923 MP3, manifiestos e IDs, rechazo de WAV históricos o fixtures sustitutos) y verificación E2E de decodificación y reproducción audible real en los tres locales (`es-419`, `pt-BR`, `en-US`) para entrada, instrucción y feedback desde la entrada normal de UI, comprobando además que las opciones no narran y soportando `MULTIPLO_STAGING_URL`.

### Modified Capabilities
<!-- Ninguna capacidad existente cambia sus requisitos funcionales; esta entrega agrega un gate de QA y verificación E2E de reproducción audible sobre capacidades ya implementadas (#157 y #158). -->

## Impact

- `tests/request-163-h03-audio-qa.test.js` (pruebas unitarias/contractuales positivas y negativas del gate de paquete y auditoría de reproducción).
- `tests/request-163-h03-audio-qa-e2e.test.js` (suite E2E en Chromium con servidor local del artefacto único pre-PR1, soporte `MULTIPLO_STAGING_URL` para `e2e-staging`, bloqueo de red externa y capturas).
- `tests/request-163-h03-audio-qa-helpers.js` (helpers reutilizables para auditoría de paquete, telemetría de decodificación/reproducción audible en navegador y validación de scripts).
- `package.json` (scripts `test:req163:unit`, `test:req163:e2e`, `test:req163:e2e:staging` e inclusión en `test:unit`, `test:e2e`, `test:e2e:staging`).
- `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md` (registro de QA H03 y trazabilidad H-AUDIO-01, H-QA-05).
- Sin cambios en backend, API, infraestructura, DNS, GitHub Pages ni `.github/workflows/`.
