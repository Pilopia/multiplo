# Proposal

## Why

El recorrido es-419 necesita una validación integral y reproducible que compruebe que las claves, parámetros, matemática, accesibilidad, texto infantil y audio local permanecen coherentes en Múltiplo. Este Change ejecuta el alcance único de QA posterior a #82 sin recontar el inventario aprobado, reimportar recursos ni convertir evidencia local en certificación de producción.

## What Changes

- Añadir el contrato de QA del issue #83 para recorrer vistas, eventos, fases, familias, perfiles, gestos y estados offline, mute y autoplay en es-419.
- Verificar claves, parámetros, `lang`, ausencia de mezclas de idioma, lenguaje infantil, matemática, accesibilidad y funcionamiento invitado en viewports de 360 px, tablet y escritorio mediante teclado, toque y lector cuando sea automatizable localmente.
- Verificar fallos de audio y red con texto español accesible, registro de `URL` cuando exista, `audio_id`, locale y error, sin reintentos agresivos ni sustitución de idioma.
- Reutilizar únicamente el manifiesto, fixtures y archivos locales ya importados; separar cualquier obtención editorial TSV de MP3 y no recontar, producir, sintetizar, transcribir ni reimportar los 1.923 MP3.
- Emitir un dictamen reproducible en español, APTO o NO APTO, sustentado en comandos y resultados reales, con bloqueos concretos y sin declarar trabajo no ejecutado.
- Mantener el alcance en Pilopia/multiplo, con mocks, datos sintéticos y red externa bloqueada; no modificar infraestructura, publicación, API común, otros repositorios, mini me ni despliegues.

## Capabilities

### New Capabilities

Ninguna. El Change extiende una capacidad de QA existente.

### Modified Capabilities

- `qa-accessibility-experience-regressions`: añade la aceptación específica de QA trilingüe es-419 del issue #83, su dependencia FIFO de #82, cobertura de localización/audio y dictamen reproducible sin reimportación.

## Impact

- Artefactos OpenSpec de delta, diseño y tareas; posibles pruebas/fixtures locales y evidencia de QA en Apply/Verify, sin cambios de infraestructura ni de contratos remotos.
- Dependencias de lectura: `internationalization-contract`, las tres specs de completitud editorial, `audio-coverage-matrix`, `narration-audio-player`, `editorial-manifest-importer` y `pedagogical-adventure-qa`; se reutilizan sus contratos y recursos, sin reabrir sus incrementos.
- La ejecución real queda condicionada a la integración del PR de #82 y deberá usar el ejecutor Chromium local para las comprobaciones navegables, dejando las validaciones exclusivamente físicas como seguimiento posterior no bloqueante.
