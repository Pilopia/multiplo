# Proposal

## Why

`StarGuideCoordinator` (`js/star-guide.js`) actualmente resuelve locuciones mediante `selectFolaClip` (`js/fola-catalog.js`), que apunta a los WAV históricos de Fola (`assets/audio/fola/audios/*.wav`), y los eventos de Aventura en `js/app.js` y `js/adventure-orchestrator.js` no reproducen los MP3 editoriales trilingües empaquetados por `#156` y `#157` en `assets/audio/editorial/`. Esto deja sin narración aprobada por evento e idioma a la experiencia de Aventura (hallazgos `H-AUDIO-03` y `H-UX-02`).

## What Changes

- Conectar `StarGuideCoordinator` y el flujo de Aventura (`js/app.js`, `js/adventure-orchestrator.js`) al manifiesto editorial local (`assets/audio/editorial/manifest.json` y manifiestos por locale `assets/audio/editorial/<locale>/manifest.json`).
- Documentar y registrar la tabla de disparo de Aventura (evento, disparador UI, `audio_id` canónico, `locale` y ruta estática relativa `assets/audio/editorial/<locale>/<audio_id>.mp3`) cubriendo:
  - Entrada a las tres fases (`warming`, `practice`, `closing`).
  - Instrucciones de actividades/mecánicas donde el manifiesto tiene clip aprobado.
  - Retroalimentación (acierto, reintento, pistas y comprobación) donde el manifiesto tiene clip aprobado.
  - Mensajes de retos opcionales (oferta, ayuda, omisión/salto y cierre) donde el manifiesto tiene clip aprobado.
- Garantizar que las opciones numéricas de respuesta no tengan audio asociado y que Aventura no recurra a la voz histórica WAV de Fola (`assets/audio/fola/`).
- Cancelar cualquier reproducción activa al cambiar de idioma (`onLanguageChange`), vista o evento; si falta un clip o falla su carga/reproducción, mantener visible el texto equivalente y permitir continuar sin sustituir de idioma, sin reintentos agresivos y sin solicitudes a Google Drive ni red externa.

## Capabilities

### New Capabilities
- Ninguna (se extiende la capacidad existente de la guía de voz y texto).

### Modified Capabilities
- `star-guide-voice-text`: Agregar requisitos para que `StarGuideCoordinator` y los eventos de Aventura resuelvan y reproduzcan narraciones locales por `audio_id` y `locale` (`es-419`, `pt-BR`, `en-US`) desde el manifiesto editorial empaquetado (`assets/audio/editorial/manifest.json`), cubriendo fases, instrucciones, retroalimentación y retos sin voz histórica Fola, sin audio en opciones numéricas, con cancelación en cambio de idioma y respaldo textual sin sustitución de locale.

## Impact

- **Código afectado**: `js/star-guide.js`, `js/app.js`, `js/adventure-orchestrator.js` y módulo/registro de resolución del manifiesto editorial de Aventura (p. ej. `js/editorial-contract.js` o un resolver dedicado).
- **Activos consumidos**: `assets/audio/editorial/manifest.json`, `assets/audio/editorial/{es-419,pt-BR,en-US}/manifest.json` y `assets/audio/editorial/{es-419,pt-BR,en-US}/*.mp3` (solo lectura local, empaquetados por `#157`).
- **Dependencias**: `#156` (importador/manifiesto) y `#157` (empaquetado estático de los 1.923 MP3), ya integrados en `main`.
- **Pruebas y CI**: Pruebas unitarias/contrato (negativa y positiva), prueba E2E local con navegador real (Chromium/Puppeteer) con red externa bloqueada, soporte `MULTIPLO_STAGING_URL` e integración en `e2e-staging` sin modificar infraestructura ni desplegar manualmente.
