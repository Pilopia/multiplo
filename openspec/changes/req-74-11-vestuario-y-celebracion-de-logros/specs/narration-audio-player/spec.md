# Spec Delta

## ADDED Requirements

### Requirement: Reproduce la celebración mediante el contrato de narración
El reproductor SHALL aceptar la solicitud de celebración por `audio_id` y locale mediante su resolución local inyectable, mantener como máximo una reproducción activa y cancelar la anterior cuando cambie el evento, locale o ruta. No SHALL consultar servicios externos ni crear rutas o IDs.

#### Scenario: Fixture de celebración disponible
- **DADO** un `audio_id` y locale presentes en un fixture local
- **CUANDO** se dispara la celebración tras un logro nuevo
- **ENTONCES** se intenta reproducir únicamente ese recurso, se conserva el texto y el control Continuar permanece disponible

#### Scenario: Fixture ausente o cancelado
- **DADO** un recurso ausente, inválido o cancelado por mute/cambio de vista
- **CUANDO** se solicita la celebración
- **ENTONCES** se informa el fallo con URL, ID, locale y error cuando exista URL, se conserva el texto y no se reintenta agresivamente

