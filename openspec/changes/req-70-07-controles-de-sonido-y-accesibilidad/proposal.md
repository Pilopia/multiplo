# Proposal

## Why

Tras la integración de #69, Múltiplo ya dispone de un reproductor local para narraciones, pero el alcance de #70 necesita cerrar la experiencia de control: el silencio debe persistir durante la navegación, la repetición debe funcionar después de un autoplay bloqueado y el juego debe seguir siendo comprensible cuando el audio falla. Este incremento entrega ese comportamiento para el juego invitado, sin ampliar el catálogo ni producir recursos de audio.

## What Changes

- Añadir un control global de sonido persistente que detenga voz y efectos al silenciar, conserve la preferencia al recargar o cambiar de actividad y sea operable con teclado y toque.
- Permitir repetir la consigna vigente mediante un gesto permitido después de un autoplay bloqueado, cancelando cualquier reproducción anterior para evitar solapamientos.
- Mantener siempre visible el texto equivalente de consignas, pistas y feedback, con continuidad del juego ante ausencia, rechazo o corrupción del audio.
- Reutilizar el reproductor y los recursos autorizados existentes; reproducir efectos breves neutros solo cuando ya exista un recurso reutilizable y dejar silencio controlado cuando no exista.
- Entregar etiquetas, ayudas y estados de los controles en `es-419`, `pt-BR` y `en-US`, sin habilitar locales incompletos ni usar TTS/STT, servicios externos o generación de audio.
- Validar el flujo con fixtures, mocks, red externa bloqueada y datos sintéticos; no comprobar transporte de MP3 ni modificar infraestructura, publicación, API, workflows o despliegues.

## Capabilities

### New Capabilities

<!-- No se crea una capacidad paralela: el comportamiento pertenece a la guía y reproductor de sonido existentes. -->

### Modified Capabilities

- `star-guide-voice-text`: ampliar el contrato de silencio global persistente, repetición tras gesto, efectos no superpuestos y texto equivalente permanente.
- `narration-audio-player`: precisar el comportamiento de reproducción tras autoplay bloqueado, cancelación y fallback controlado para la consigna vigente.

## Impact

- Frontend estático: controles de sonido, estado local de preferencia, integración de la guía y textos de accesibilidad.
- Reutiliza `multiplo_sound_enabled`, `NarrationAudioPlayer`, el catálogo/resolvedor local y los WAV versionados ya aprobados; no crea un catálogo completo ni nuevos binarios.
- Pruebas unitarias y E2E locales con fixtures de los tres locales y navegador Chromium configurado; las comprobaciones de transporte e integridad de MP3 quedan fuera, según #75–78.
- Dependencia: PR de #69 integrado antes de aplicar este Change. El trabajo queda limitado a Pilopia/multiplo, mantiene FIFO y no reabre #53 ni ejecuta incrementos posteriores.
