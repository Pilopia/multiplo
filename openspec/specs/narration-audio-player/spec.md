# narration-audio-player Specification

## Purpose

Define una frontera local, inyectable y no bloqueante para reproducir un único recurso de narración por `audio_id` y locale, con cancelación determinista y diagnóstico seguro mientras el juego conserva su texto y navegación.

## Requirements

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

### Requirement: Resuelve y reproduce únicamente el recurso solicitado

El reproductor SHALL aceptar un `audio_id` y un locale, y SHALL obtener el recurso mediante una resolución inyectable local. Para `es-419` y `pt-BR`, SHALL resolver mediante el manifiesto local importado sin consultar red, crear rutas, mapear otro ID ni sustituir el locale. Una solicitud válida SHALL intentar reproducir únicamente el recurso que corresponde a esos dos valores; no SHALL mapear eventos, fabricar rutas, sustituir locales ni consultar servicios externos.

#### Scenario: Reproduce el recurso del identificador y locale
- **DADO** un `audio_id` y un locale con un fixture local resoluble
- **CUANDO** se solicita la reproducción
- **ENTONCES** el reproductor solicita y reproduce solo ese recurso, conservando el locale utilizado en la resolución

#### Scenario: La resolución puede sustituirse por un fixture
- **DADO** un reproductor configurado con una resolución inyectada
- **CUANDO** se solicita un `audio_id` y locale
- **ENTONCES** se utiliza esa resolución sin leer una fuente global, importar binarios ni llamar a la red

#### Scenario: Ausencia sin fallback de locale

- **DADO** que el recurso `es-419` no está disponible
- **CUANDO** se solicita su reproducción
- **ENTONCES** el resolver devuelve ausencia controlada y no intenta un recurso `pt-BR`, `en-US` ni otro locale

#### Scenario: Ausencia portuguesa sin fallback de locale

- **DADO** que el recurso `pt-BR` no está disponible
- **CUANDO** se solicita su reproducción
- **ENTONCES** el resolver devuelve ausencia controlada y no intenta un recurso `es-419`, `en-US` ni otro locale

### Requirement: Mantiene una sola voz activa y cancela transiciones obsoletas

El reproductor SHALL mantener como máximo una voz activa. Una nueva solicitud, cambio de evento, cambio de ruta o cambio de locale SHALL cancelar la reproducción anterior antes de iniciar la nueva, y los callbacks tardíos de la reproducción cancelada SHALL no modificar el estado de la solicitud vigente.

#### Scenario: Una nueva solicitud cancela el clip anterior
- **DADO** un clip activo
- **CUANDO** llega otra solicitud de reproducción
- **ENTONCES** el clip anterior se cancela sin solapamiento y solo el nuevo clip puede quedar activo

#### Scenario: Ruta o locale cancelan la narración
- **DADO** un clip activo durante una vista
- **CUANDO** cambia la ruta o el locale
- **ENTONCES** se cancela el clip activo antes de continuar la transición y no se reproduce una narración obsoleta

#### Scenario: Un callback tardío no revive un clip cancelado
- **DADO** que una reproducción anterior ya fue cancelada
- **CUANDO** llega su evento tardío de finalización o error
- **ENTONCES** ese evento se ignora para el estado actual y no interrumpe ni reemplaza la solicitud vigente

### Requirement: Reporta fallos de audio de forma controlada y no bloqueante

El reproductor SHALL convertir un recurso ausente, corrupto, una URL inválida o un rechazo de reproducción en un resultado de fallo controlado. Cuando exista una URL, el diagnóstico SHALL identificar URL, `audio_id`, locale y error concreto; el fallo SHALL conservar siempre visible el texto equivalente y no SHALL interrumpir el juego ni provocar reintentos agresivos. Una consigna cuyo autoplay fue rechazado SHALL poder solicitarse de nuevo únicamente tras un gesto explícito del jugador, una vez por activación, sin solapar la reproducción anterior. No SHALL afirmar que el audio fue escuchado si no hubo escucha observable.

#### Scenario: Recurso ausente
- **DADO** un `audio_id` y locale sin fixture resoluble
- **CUANDO** se solicita la reproducción
- **ENTONCES** se devuelve un fallo controlado con `audio_id`, locale y error de ausencia, sin llamada externa y sin bloquear la interacción

#### Scenario: Recurso corrupto o reproducción rechazada
- **DADO** un fixture corrupto o una plataforma que rechaza `play()`
- **CUANDO** se solicita la reproducción
- **ENTONCES** se devuelve un fallo controlado con el error concreto, se conserva el texto equivalente y el juego continúa operativo

#### Scenario: No se hacen reintentos agresivos
- **DADO** un fallo de resolución o reproducción
- **CUANDO** termina la solicitud
- **ENTONCES** el reproductor no repite automáticamente la solicitud ni contacta servicios externos

#### Scenario: Reintento explícito después de autoplay bloqueado
- **DADO** que el intento automático de la consigna vigente fue rechazado por el navegador
- **CUANDO** el jugador realiza un gesto y activa Repetir
- **ENTONCES** el reproductor intenta únicamente esa consigna, cancela la solicitud previa si aún existe, no superpone audio y devuelve un resultado controlado si vuelve a fallar

#### Scenario: Fallback visible independiente del reproductor
- **DADO** que falta, falla o está silenciado el recurso de una consigna
- **CUANDO** el jugador usa teclado o toque para continuar
- **ENTONCES** el texto equivalente y los controles permanecen visibles y la actividad continúa sin depender de audio audible

#### Scenario: Escucha no confirmada

- **DADO** que la resolución o reproducción no confirma escucha
- **CUANDO** se genera la evidencia del evento
- **ENTONCES** se registra el fallo o estado no confirmado y no se declara que el audio fue escuchado

### Requirement: Se valida con fixtures locales y respeta los límites del incremento

La validación SHALL usar fixtures locales, mocks, datos sintéticos y red externa bloqueada. Este Change SHALL poder verificar el manifiesto y la integridad de MP3 concretos `pt-BR` ya aprobados por #77, además de resolver clips cacheados versionados durante una sesión offline, pero no SHALL recontar el inventario, producir, sintetizar, transcribir ni usar TTS/STT en runtime, modificar infraestructura o desplegar; el juego invitado gratuito y el fallback textual SHALL permanecer disponibles.

#### Scenario: QA local sin red
- **DADO** un conjunto de fixtures sintéticos para los tres locales contractuales
- **CUANDO** se ejecutan las pruebas del reproductor
- **ENTONCES** no se realizan llamadas a la API común, Drive, TSV, carpeta MP3 ni otro destino público

#### Scenario: Falta audio y el juego sigue
- **DADO** que el recurso solicitado no está disponible
- **CUANDO** el jugador continúa la actividad
- **ENTONCES** se muestra el texto equivalente y permanecen operativos el juego, la navegación y el modo invitado

#### Scenario: Ejecutor local sin llamadas externas

- **DADO** un fixture español válido y otro ausente
- **CUANDO** el ejecutor recorre la reproducción en un navegador local
- **ENTONCES** el clip válido se asocia a su ID y el ausente conserva texto, controles y navegación sin llamadas externas

#### Scenario: Clip cacheado durante offline

- **DADO** un clip válido cacheado para la versión, locale e `audio_id` solicitados
- **CUANDO** el navegador está offline y se dispara el evento
- **ENTONCES** el reproductor usa el clip local, no usa TTS ni red externa y conserva el texto equivalente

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
