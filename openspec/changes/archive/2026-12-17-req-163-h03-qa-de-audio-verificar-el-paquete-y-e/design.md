# Design

## Context

Las entregas #157 y #158 implementaron el empaquetado estático de 1.923 MP3 editoriales (`scripts/static-audio-artifact-packaging.mjs`) y la narración editorial de Aventura (`js/adventure-audio.js` y `js/star-guide.js`). Sin embargo, la verificación E2E previa de #158 solo comprobaba respuestas HTTP y utilizaba llamadas internas (`window.__multiploApp.guide.speakInstruction`) para `pt-BR` y `en-US`. Ver `proposal.md` para la motivación completa.

Restricciones de contexto:
- Pre-PR1: todo debe ejecutarse localmente contra el paquete único construido en el worktree (`dist/pages`), con red externa bloqueada y sin contactar staging LAN (`192.168.0.194`), GitHub Pages ni `https://api.pilopia.com`.
- Post-PR1: `e2e-staging` ejecuta `npm run test:e2e:staging` con `MULTIPLO_STAGING_URL=http://192.168.0.194:8101`.
- Sin cambios de backend, API, workflows de CI ni despliegue manual.

## Goals / Non-Goals

**Goals:**
- Construir/validar el paquete estático único (`dist/pages` en local o manifiesto servido en `MULTIPLO_STAGING_URL`) verificando 1.923 MP3 (641 por locale), manifiestos, IDs y separación de los 4 WAV de efectos.
- Medir en Chromium la **decodificación y reproducción audible real** de `HTMLAudioElement` (`readyState >= 2`, `duration > 0`, progreso temporal `currentTime > 0` / `played.length > 0` o eventos `playing`/`ended` y decodificación Web Audio `decodeAudioData` sobre los bytes servidos) para muestras de **entrada** (`phase:warming`), **instrucción** (`activity:*`) y **feedback** (`feedback:retry` / `feedback:success`) en `es-419`, `pt-BR` y `en-US`.
- Recorrer la UI exclusivamente mediante acciones visibles (clics/selecciones desde `Inicio` -> `Jugar` -> `Aventura` y selector de idioma `#language-selector-header select.language-selector`), sin invocar métodos internos de `window.__multiploApp.guide`.
- Comprobar que las opciones de respuesta (`[data-answer]`) no disparan narración (`numero_*` ni clips de opción).
- Soportar pruebas negativas reproducibles y pruebas positivas con capturas locales y registro estructurado de evidencia.

**Non-Goals:**
- Modificar el catálogo aprobado de 1.923 MP3, generar o sintetizar audio en runtime, ni modificar `scripts/static-audio-artifact-packaging.mjs` o el contrato de `StarGuideCoordinator` salvo que la auditoría revele un defecto real.
- Usar TTS/STT o micrófono para validar pronunciación.
- Modificar `.github/workflows/*` o infraestructura de staging/Pages.

## Decisions

1. **Verificación sobre el paquete único (`dist/pages`) en local y artefacto servido en staging**
   - *Decisión*: En modo local (`!MULTIPLO_STAGING_URL`), la suite E2E asegura que `dist/pages` esté construido mediante `buildPagesArtifact` (o lo construye/valida vía `validateStaticAudioArtifact`) y levanta el servidor HTTP estático apuntando a `dist/pages`, no a la raíz cruda del repositorio. En modo staging (`MULTIPLO_STAGING_URL`), obtiene y valida el manifiesto raíz y por locale directamente desde la URL servida y verifica las muestras en vivo.
   - *Alternativa considerada*: Servir la raíz del worktree como en `request-158-e03-audio-narration-e2e.test.js`. Se descarta porque H03 exige explícitamente gate sobre un **único paquete versionado** (`dist/pages` es el artefacto que luego se promueve a staging/Pages).

2. **Observación no invasiva de reproducción audible real en Chromium**
   - *Decisión*: Instrumentar en `page.evaluateOnNewDocument` un observador pasivo sobre `window.Audio` / `HTMLMediaElement.prototype.play` que registra la instancia real sin reemplazar su implementación ni simular reproducción, capturando `src`, `readyState`, `duration`, `currentTime`, `played.length`, `paused`, `ended`, eventos `loadeddata`/`canplay`/`playing`/`ended`/`error` y resolución de la promesa `play()`. Adicionalmente, verificar decodificación real de los MP3 muestreados mediante `AudioContext.decodeAudioData` en el navegador (o verificación de bytes MP3 servidos) y lanzar Chromium con `--autoplay-policy=no-user-gesture-required` tras el gesto inicial real en UI (`#btn-start-game` / `#btn-adventure-start`).
   - *Alternativa considerada*: Confiar únicamente en `response.status() === 200` de `page.on('response')`. Se descarta porque la solicitud HTTP no garantiza que el recurso sea un MP3 decodificable ni que el elemento de audio haya avanzado en reproducción.

3. **Recorrido 100% por UI para los tres locales (sin llamadas internas)**
   - *Decisión*: Desde `Inicio` -> `#btn-start-game` -> `#btn-adventure-start`, el test observa `phase:warming` y la instrucción de la primera actividad en `es-419`, interactúa con una opción incorrecta y una correcta visibles en el DOM para observar `feedback:retry` y `feedback:success` (y verificar que el clic en opción no disparó `numero_*`), luego cambia el idioma mediante `#language-selector-header select.language-selector` a `pt-BR` y `en-US` y continúa/avanza o interactúa con controles visibles de actividad/repetición (`#btn-adventure-repeat` / `#btn-adventure-next` / opciones) para disparar naturalmente entrada, instrucción y feedback en `pt-BR` y `en-US`.
   - *Alternativa considerada*: Llamar a `window.__multiploApp.guide.speakInstruction(...)`. Se descarta explícitamente por el criterio de entrega de H03 ("sin sustituir acciones del niño por llamadas a funciones").

4. **Registro estructurado y gate `NO APTO`**
   - *Decisión*: Centralizar en `tests/request-163-h03-audio-qa-helpers.js` la función evaluadora que exige para cada locale (`es-419`, `pt-BR`, `en-US`): inventario completo (641 MP3, 0 WAV Fola en Aventura), y para cada categoría (`entry`, `instruction`, `feedback`): URL local HTTP 200, `audio_id` válido en manifiesto, `decoded === true`, `audible === true` (`readyState >= 2`, `duration > 0`, reproducción observada sin error ni rechazo) y `optionNarrationCount === 0`. Cualquier fallo marca el locale como `NO APTO` sin sustitución por fixture.

## Risks / Trade-offs

- **Riesgo**: En headless Chromium sin dispositivo de audio físico, `AudioContext` o `HTMLAudioElement.play()` puede requerir flags específicos o tiempo breve para avanzar `currentTime`.
  → **Mitigación**: Lanzar Chromium con `--autoplay-policy=no-user-gesture-required` (ya probado en `request-158`), realizar siempre el gesto real inicial (`#btn-start-game` y `#btn-adventure-start`), esperar explícitamente a `playing`/`ended` o `currentTime > 0` con timeout acotado, y fallar (nunca falsear `audible = true`) si el navegador no confirma decodificación y reproducción.
- **Riesgo**: El selector de idioma en medio de una actividad podría reiniciar o conservar el estado según la implementación actual de Aventura.
  → **Mitigación**: Verificar en Apply el flujo exacto de `#language-selector-header select.language-selector` dentro de `#view-aventura` y usar controles visibles reales (como `#btn-adventure-next`, repetición de consigna o nueva sesión desde `Inicio`) para asegurar que `entrada`, `instrucción` y `feedback` se disparen por UI en cada uno de los tres locales.
