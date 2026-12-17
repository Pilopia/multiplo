# Design

## Context

`StarGuideCoordinator` (`js/star-guide.js`) actualmente resuelve las locuciones mediante `selectFolaClip` (`js/fola-catalog.js`), que apunta a los archivos históricos WAV (`assets/audio/fola/audios/*.wav`), y las llamadas en `js/app.js` dentro del flujo de Aventura no conectan las fases, instrucciones de actividades, retroalimentación ni retos al manifiesto editorial empaquetado por `#156` y `#157` (`assets/audio/editorial/manifest.json` y `assets/audio/editorial/<locale>/manifest.json` con 641 MP3 validados por locale en `es-419`, `pt-BR` y `en-US`).

Véase `proposal.md` para la motivación y `specs/star-guide-voice-text/spec.md` para los requisitos normativos.

## Goals / Non-Goals

**Goals:**
- Proveer un registro explícito y verificable de disparadores de Aventura (`event`, `uiTrigger`, `audio_id`, `locale`, `staticPath`) alineado con `assets/audio/editorial/manifest.json`.
- Conectar `StarGuideCoordinator` al manifiesto editorial local para resolver rutas estáticas relativas (`assets/audio/editorial/<locale>/<audio_id>.mp3`) usando el `locale` efectivo (`es-419`, `pt-BR`, `en-US`).
- Disparar la narración en los puntos reales de Aventura en `js/app.js`: entrada a las tres fases (`warming`, `practice`, `closing`), instrucciones de actividades/mecánicas, retroalimentación (acierto, reintento, pistas y comprobación) y mensajes de retos opcionales donde exista clip aprobado.
- Cancelar toda reproducción o resolución pendiente al cambiar de idioma, evento o vista; mantener el texto visible y continuidad sin sustitución de idioma ante MP3 ausente o error de reproducción.
- Soportar validación local (red externa bloqueada) y `MULTIPLO_STAGING_URL` para `e2e-staging`.

**Non-Goals:**
- Agregar audio a opciones numéricas de respuesta.
- Narrar eventos de Aventura con los WAV históricos de Fola (`assets/audio/fola/`).
- Realizar peticiones a Google Drive, TSV remotos o servicios TTS/STT en runtime.
- Modificar infraestructura, workflows de publicación Pages/DNS/proxy o desplegar manualmente.

## Decisions

- **Registro de disparadores y resolver editorial local (`js/adventure-audio.js` + `js/star-guide.js`)**:
  - Se define un módulo puro con la tabla de disparo de Aventura (fases `warming`/`practice`/`closing`, instrucciones por plantilla/familia/mecánica, retroalimentación `adv_success_*`/`adv_retry_*`/pistas/comprobación y retos `adv_challenge_*`) y una función pura de resolución contra el manifiesto editorial (`status === 'validated'`, coincidencia exacta de `audio_id` y `locale`, ruta relativa `assets/audio/editorial/${entry.filename}`).
  - *Alternativa considerada*: codificar rutas MP3 directamente en `js/app.js`. Se descarta porque duplica el manifiesto, dificulta verificar cobertura contra `manifest.json` y acopla la UI a rutas físicas.
- **Carga local del manifiesto y aislamiento de locale en `StarGuideCoordinator`**:
  - `StarGuideCoordinator` acepta `editorialManifest` o `editorialManifestLoader` (por defecto `fetch('assets/audio/editorial/manifest.json')` cacheado en memoria, sin red externa).
  - Para eventos de Aventura (o cuando el modo editorial está activo), `speakInstruction` resuelve únicamente en el manifiesto editorial para `this.localeProvider()`. Si no existe entrada validada para ese `audio_id` y `locale`, no recurre a `selectFolaClip` ni a otro locale: emite `onAudioStatusChange({ code: 'resource-missing', ... })`, conserva el texto visible y deja continuar.
  - La cancelación (`cancelSpeech()`, incrementando `activeNarrationId`) invalida tanto audio HTML en curso como resoluciones asíncronas pendientes del manifiesto al cambiar de idioma (`onLanguageChange`), vista o evento.
- **Disparo en transiciones reales de UI en `js/app.js` sin repetir en re-renders**:
  - `renderAdventureView()` se ejecuta en múltiples interacciones de UI; por ello, los disparos de entrada a fase e instrucción de actividad se emiten únicamente al entrar en Aventura o cambiar de actividad/fase activa, mientras que retroalimentación, pistas y ayuda de reto se disparan en sus acciones correspondientes (`answerAdventure`, `handleAdventureSupport`, botones de reto/omisión).
  - Los botones numéricos (`btn-option` / opciones de respuesta) no invocan narración.
  - Los efectos WAV existentes (`acierto.wav`, `intento.wav`, `celebracion.wav`, `clic.wav`) se conservan separados en su canal de efectos.
- **Estrategia de pruebas (negativa, positiva y E2E real)**:
  - Prueba unitaria/contrato negativa (que falle antes del cambio al verificar que Aventura no resuelve contra `assets/audio/fola/*.wav` y sí contra `assets/audio/editorial/<locale>/<audio_id>.mp3`) y pruebas positivas cubriendo los tres locales, fases, instrucciones, retroalimentación, retos, opciones numéricas sin audio, cancelación por cambio de idioma y respaldo textual ante MP3 ausente.
  - Prueba E2E en navegador real (Chromium/Puppeteer) entrando por la UI normal (`#btn-adventure-start`), recorriendo muestra por fase y los tres locales con red externa bloqueada, verificando peticiones reales a `assets/audio/editorial/<locale>/*.mp3`, ausencia de llamadas a Drive/Fola WAV y captura/evidencia del recorrido, con soporte `MULTIPLO_STAGING_URL`.

## Risks / Trade-offs

- **Carga asíncrona del manifiesto en el primer clic** → Precargar `assets/audio/editorial/manifest.json` de forma no bloqueante al iniciar la app y proteger toda continuación tras `await` con `activeNarrationId` para evitar condiciones de carrera si el usuario cambia de idioma o vista antes de que resuelva.
- **Política de autoplay en navegador** → Los disparadores se enlazan a gestos reales del usuario (`notifyUserGesture()`), y ante un rechazo `play-rejected` se conserva el texto equivalente y el botón de repetición sin reintentos agresivos.
