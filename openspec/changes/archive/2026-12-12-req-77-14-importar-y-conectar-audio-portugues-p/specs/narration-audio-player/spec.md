# Spec Delta

## MODIFIED Requirements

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

### Requirement: Se valida con fixtures locales y respeta los límites del incremento

La validación SHALL usar fixtures locales, mocks, datos sintéticos y red externa bloqueada. Este Change SHALL poder verificar el manifiesto y la integridad de MP3 concretos `pt-BR` ya aprobados por #77, pero no SHALL recontar el inventario, producir, sintetizar, transcribir ni usar TTS/STT en runtime, modificar infraestructura o desplegar; el juego invitado gratuito y el fallback textual SHALL permanecer disponibles.

#### Scenario: QA local sin red
- **DADO** un conjunto de fixtures sintéticos para los tres locales contractuales
- **CUANDO** se ejecutan las pruebas del reproductor
- **ENTONCES** no se realizan llamadas a la API común, Drive, TSV, carpeta MP3 ni otro destino público

#### Scenario: Falta audio y el juego sigue
- **DADO** que el recurso solicitado no está disponible
- **CUANDO** el jugador continúa la actividad
- **ENTONCES** se muestra el texto equivalente del locale solicitado y permanecen operativos el juego, la navegación y el modo invitado sin fallback de idioma

#### Scenario: Ejecutor local sin llamadas externas
- **DADO** un fixture español válido y otro portugués ausente
- **CUANDO** el ejecutor recorre la reproducción en un navegador local
- **ENTONCES** el clip válido se asocia a su ID y el ausente conserva texto, controles y navegación sin llamadas externas
