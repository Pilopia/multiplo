# Design

## Context

El cambio se monta sobre la línea base de #69: `js/narration-audio-player.js` resuelve un único `audio_id × locale`, cancela solicitudes obsoletas y devuelve fallos controlados; `js/star-guide.js` mantiene el estado de sonido, la clave `multiplo_sound_enabled`, el gesto de usuario y los efectos locales; `js/app.js` conecta esos controles con la UI existente en `index.html`. El contrato i18n vigente ya reconoce `es-419`, `pt-BR` y `en-US` y exige fallback textual. La motivación y los límites están en `proposal.md`; los comportamientos normativos están en los dos deltas de `specs/`.

## Goals / Non-Goals

**Goals:**

- Centralizar el mute global como una preferencia local booleana reutilizando el writer y la clave existentes, con actualización coherente de `aria-pressed`, etiqueta, título y estado visible.
- Mantener una sola reproducción activa: repetir cancela la solicitud anterior, solo se inicia después de un gesto permitido y los callbacks tardíos no alteran la consigna actual.
- Separar texto equivalente y navegación del resultado del audio; la ausencia de un WAV reutilizable produce silencio controlado, nunca un recurso inventado.
- Añadir fixtures unitarios y checks E2E locales que observen persistencia, repetición, no solapamiento, fallback y los tres locales sin red externa.

**Non-Goals:**

- No mapear el catálogo completo de 1.923 MP3, recontarlo, generarlo, sintetizarlo, transcribirlo ni validarlo por transporte.
- No añadir backend, API, telemetría, TTS/STT, dependencias, cambios de Pages, base path, DNS, workflows o despliegue.
- No reabrir #53, ejecutar #11, implementar #55/#60/#56/#61 ni anticipar #75–78; la dependencia de implementación es el PR integrado de #69.

## Decisions

1. **Reutilizar el estado y reproductor existentes.** `star-guide.js` seguirá siendo el dueño del estado global de sonido y `NarrationAudioPlayer` seguirá siendo la frontera de una sola narración. Se elige esto sobre crear un servicio de audio o un catálogo paralelo porque preserva la clave local, la cancelación y la evidencia de #69.
2. **Reintento explícito, no automático.** El rechazo de `play()` devuelve un fallo con `retry: false`; el handler de Repetir puede solicitar la misma consigna únicamente desde la activación del control. Se descarta un backoff o reintento automático porque el Request exige evitar reintentos agresivos y el gesto del niño es la señal compatible con autoplay.
3. **Texto primero y efectos opcionales.** El texto equivalente se renderiza antes de solicitar audio y permanece en el DOM durante el fallo. Los efectos breves se resuelven únicamente desde recursos locales ya existentes, con el mismo mute y exclusión mutua de la voz; si el recurso no existe, no se fabrica un sustituto y se conserva silencio.
4. **Locales contractuales como fixtures.** Las nuevas etiquetas y ayudas se añaden al catálogo local único para `es-419`, `pt-BR` y `en-US`, usando fixtures sintéticos en QA. Se conserva el selector y la resolución de i18n existentes en lugar de introducir una capa de traducción específica para audio.
5. **Verificación de navegador por el executor configurado.** Los checks de teclado/toque, viewport, persistencia tras recarga, autoplay rechazado y ausencia de solapamiento se ejecutan en Chromium local sobre el artefacto permitido, bloqueando red externa y fuentes remotas. No se delegan a validación humana los checks automatizables.

## Risks / Trade-offs

- [El almacenamiento local puede fallar o contener un valor corrupto] → usar el fallback de progreso/preferencia ya existente, mantener el juego en memoria y dejar un estado visible sin prometer persistencia.
- [El navegador rechaza audio incluso después del gesto] → tratarlo como resultado controlado, conservar texto y no reintentar sin otra activación explícita.
- [Un efecto corto se superpone a una narración] → conservar un único canal activo o cancelar el anterior antes de iniciar el siguiente, y probar ambos órdenes en fixtures.
- [Una traducción nueva queda ausente en un locale] → validar cobertura tripartita antes de habilitar el control y fallar con diagnóstico de clave/locale/origen.
- [El PR de #69 no está integrado] → Apply queda bloqueado por la dependencia declarada; no se sustituye el reproductor con una implementación paralela.

## Migration Plan

No hay migración de datos ni despliegue en este Change. En Apply se conservará la clave `multiplo_sound_enabled` y el formato de progreso vigente; los usuarios existentes mantendrán su preferencia. El rollback consiste en retirar la integración nueva manteniendo la frontera #69 y el contrato de fallback, sin borrar almacenamiento local ni recursos versionados.

## Open Questions

No quedan preguntas abiertas que cambien el contrato, la arquitectura o las tareas. La elección concreta de un WAV reutilizable se resolverá durante Apply mediante el inventario local; si no hay uno autorizado, la especificación exige silencio controlado.
