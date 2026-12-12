# Spec Delta

## MODIFIED Requirements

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
