# Tasks

## 1. Registro de disparadores y resolver editorial local

- [x] 1.1 Definir el módulo de registro y resolución de narración editorial de Aventura (`js/adventure-audio.js`) con evento, disparador UI, `audio_id` canónico, `locale` y ruta estática relativa (`assets/audio/editorial/<locale>/<audio_id>.mp3`) validada contra el manifiesto real (`assets/audio/editorial/manifest.json`), cubriendo entrada a las tres fases (`warming`, `practice`, `closing`), instrucciones, retroalimentación y mensajes de retos aprobados; verificar con prueba unitaria de contrato que todos los `audio_id` registrados existen en `manifest.json` para `es-419`, `pt-BR` y `en-US`.

## 2. Conexión de StarGuideCoordinator y flujo de Aventura

- [x] 2.1 Conectar `StarGuideCoordinator` (`js/star-guide.js`) al manifiesto editorial local (con soporte de inyección para pruebas y carga local por defecto sin red externa ni Google Drive) para resolver y reproducir MP3 editoriales por `audio_id` y `locale`, sin fallback a la voz histórica WAV (`assets/audio/fola/`) ni sustitución entre locales en eventos de Aventura, y cancelando resoluciones/reproducciones pendientes al cambiar de idioma, vista o evento; verificar mediante pruebas unitarias de cancelación, ausencia de clip y aislamiento de locale.
- [x] 2.2 Integrar los disparadores de Aventura en `js/app.js` (entrada a las tres fases, instrucciones por actividad/mecánica con clip aprobado, retroalimentación de acierto/reintento/pistas y mensajes de retos opcionales) sin agregar audio a las opciones numéricas, conservando los efectos WAV separados y actualizando el respaldo textual visible cuando falte o falle un clip; verificar mediante prueba de integración/DOM que las opciones numéricas no solicitan narración y cada evento dispara el `audio_id` esperado.

## 3. Pruebas negativas, positivas y E2E en navegador real

- [x] 3.1 Agregar prueba unitaria negativa (que falle antes del cambio al verificar que Aventura no usa `assets/audio/fola/*.wav` y sí el manifiesto editorial) y prueba positiva cubriendo los tres locales (`es-419`, `pt-BR`, `en-US`), fases, instrucciones, retroalimentación, retos, cambio de idioma y MP3 ausente; verificar ejecutando `node --test tests/request-158-e03-audio-narration.test.js`.
- [x] 3.2 Agregar prueba E2E en navegador real (`tests/request-158-e03-audio-narration-e2e.test.js`) con entrada normal por UI (`#btn-adventure-start`), red externa bloqueada, recorrido de muestra por fase y los tres locales verificando peticiones reales a `assets/audio/editorial/<locale>/*.mp3`, ausencia de tráfico a Google Drive o `assets/audio/fola/`, cancelación al cambiar de idioma, continuidad textual ante MP3 ausente y captura/evidencia del recorrido; registrar el script en `package.json` (`test:req158:unit`, `test:req158:e2e`, `test:req158:e2e:staging`, `test:unit`, `test:e2e` y `test:e2e:staging`) y verificar que `npm run test:req158:unit` y `npm run test:req158:e2e` pasan en el servidor local del worktree.
