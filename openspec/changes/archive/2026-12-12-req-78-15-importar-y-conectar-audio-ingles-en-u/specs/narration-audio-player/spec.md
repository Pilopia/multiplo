# Spec Delta

## ADDED Requirements

### Requirement: Reproduce el clip en-US solicitado mediante el resolver existente

El reproductor SHALL respetar la preferencia manual, el navegador y el país aproximado solo a través del resolver i18n ya existente, con `en-US` como fallback vigente. Para una solicitud inglesa SHALL reproducir únicamente el `audio_id` y locale resueltos localmente, sin crear geolocalización, consultar red ni sustituir el idioma.

#### Scenario: Solicitud inglesa válida

- **DADO** que el locale efectivo es `en-US` y existe un fixture local para el `audio_id` solicitado
- **CUANDO** ocurre el evento de narración
- **ENTONCES** se intenta reproducir únicamente ese clip inglés y se mantiene visible el texto equivalente

#### Scenario: Fallback inglés sin reimplementar selección

- **DADO** que no existe preferencia válida, idioma compatible del navegador ni país aproximado utilizable
- **CUANDO** se resuelve el locale de una solicitud de audio
- **ENTONCES** se obtiene `en-US` mediante el contrato existente, sin añadir una fuente de geolocalización o una segunda implementación del selector

### Requirement: Cancela y diagnostica fallos de clips en-US sin bloquear el juego

El reproductor SHALL cancelar el clip anterior antes de iniciar un nuevo evento o cambio de idioma y SHALL conservar como máximo una reproducción activa. Si un clip `en-US` falta, es inválido o falla al reproducir, SHALL mostrar el texto equivalente en inglés, registrar exactamente URL, ID, locale y error cuando estén disponibles, no cambiar de idioma ni reintentar agresivamente, y mantener funcional el juego.

#### Scenario: Cambio de idioma durante una narración

- **DADO** que una narración está reproduciéndose
- **CUANDO** cambia el idioma y llega un nuevo evento
- **ENTONCES** se cancela el clip anterior antes de intentar el nuevo y no hay superposición ni callback obsoleto que altere la solicitud vigente

#### Scenario: Clip inglés inválido

- **DADO** que el recurso `en-US` solicitado tiene URL inválida, está corrupto o no puede reproducirse
- **CUANDO** se intenta reproducirlo
- **ENTONCES** se muestra el texto equivalente en inglés, se registra URL, ID, locale y error, no se sustituye el locale y el usuario puede continuar jugando sin reintentos automáticos agresivos
