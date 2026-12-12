# Proposal

## Why

Múltiplo necesita una frontera local y verificable para reproducir una narración solicitada sin que cada consumidor gestione por separado recursos, cancelación o fallos. El cambio llega después de #68 para que el reproductor pueda recibir el locale vigente y mantener el juego invitado funcional con fixtures locales mientras los recursos reales se resuelven en incrementos posteriores.

## What Changes

- Introducir un servicio local de reproducción que reciba `audio_id` y locale, y resuelva su recurso mediante una dependencia inyectable.
- Garantizar una sola voz activa; cancelar la reproducción anterior cuando cambie el evento, la ruta o el locale, evitando solapamientos y callbacks obsoletos.
- Devolver fallos controlados para recursos ausentes, corruptos o rechazados por la plataforma, incluyendo URL, `audio_id`, locale y error cuando exista una URL, sin interrumpir texto, navegación ni juego.
- Integrar el evento local de cambio de locale de #59 como señal de cancelación, sin seleccionar eventos ni crear un mapeo editorial nuevo.
- Validar únicamente con fixtures locales, mocks, datos sintéticos y red externa bloqueada; no importar, producir, contar ni transportar MP3, ni usar TTS/STT en runtime.
- Mantener el juego invitado gratuito, Múltiplo como identidad de producto, Fola solo como identificador técnico legado, y todos los límites de infraestructura, publicación y despliegue fuera del alcance.

## Capabilities

### New Capabilities

- `narration-audio-player`: servicio local de reproducción por `audio_id` y locale, resolución inyectable, cancelación, exclusión de solapamiento y errores no bloqueantes.

### Modified Capabilities

- `internationalization-contract`: el evento de cambio de locale debe estar disponible para cancelar la narración activa, conservando la separación entre locale lógico y operativo y el fallback textual.

## Impact

- Afecta la frontera local de audio y sus pruebas unitarias/integración; no requiere API, backend, infraestructura, cambios de Pages, DNS, workflows, base path ni despliegue.
- Consume el contrato i18n y los recursos/fixtures locales existentes después de integrar #68; no altera el catálogo editorial, el manifiesto de Fola ni el acceso independiente al TSV y a la referencia MP3.
- La entrega debe incluir Gherkin en español, evidencia reproducible de comandos y resultados locales, y trazabilidad al Request #69 (`https://github.com/Pilopia/multiplo/issues/69`).
