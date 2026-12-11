# Spec Delta

## MODIFIED Requirements

### Requirement: Los consumidores conservan el juego y el fallback textual
La integración SHALL conservar el flujo del juego invitado, el progreso local y
el acceso adulto vigente, incluido el enlace exacto
`https://pilopia.com/familias/`. No SHALL crear un selector de idioma ni traducir
masivamente en este incremento. Si falta un audio asociado, SHALL existir texto
equivalente y el juego SHALL permanecer funcional; este Change no produce ni
comprueba transporte de MP3. La compatibilidad SHALL conservar `language: es`,
`<html lang="es">`, `manifest.webmanifest` y el respaldo `audioFallback` de la
línea base.

#### Scenario: Se integra i18n con progreso existente
- **Dado** un juego invitado con progreso local y flujo vigente
- **Cuando** se integra la infraestructura i18n
- **Entonces** el flujo y el progreso se conservan, no aparece selector de
  idioma, no se realiza traducción masiva y los valores heredados de idioma y
  fallback permanecen compatibles

#### Scenario: Falta un audio opcional
- **Dado** una entrada con `audio_id` ausente o no disponible
- **Cuando** se muestra el mensaje en el juego
- **Entonces** se presenta el texto equivalente y el juego continúa funcional

## ADDED Requirements

### Requirement: Los consumidores adoptan selector y resolución sin traducción masiva
La integración SHALL conservar el flujo del juego invitado, el progreso local y
el acceso adulto vigente mientras ofrece la resolución y selección de idioma
definidas por este Change. No SHALL traducir masivamente ni habilitar catálogos
incompletos; SHALL conservar el fallback textual, `language: es`,
`<html lang="es">` y `manifest.webmanifest`.

#### Scenario: Se integra i18n con selector sin traducir masivamente
- **Dado** un juego invitado con progreso local y flujo vigente
- **Cuando** se integra la infraestructura i18n de este Change
- **Entonces** el flujo y el progreso se conservan, se ofrece el selector en las superficies autorizadas, no se realiza traducción masiva y los valores heredados de idioma y fallback permanecen compatibles

### Requirement: La resolución pura prioriza preferencias y dispone de fallback estable
La resolución SHALL ser una operación pura que priorice una preferencia explícita
válida de invitado o perfil, después el primer idioma compatible de la lista del
navegador y después el país aproximado ya disponible, conforme a una tabla de
normalización documentada. Idiomas o países desconocidos SHALL resolver a
`en-US`; la resolución no SHALL crear un servicio, usar GPS, leer IP ni
almacenar ubicación.

#### Scenario: Prioriza la preferencia explícita
- **Dado** una preferencia explícita ES y un navegador PT
- **Cuando** se ejecuta la resolución pura
- **Entonces** el locale lógico resuelto es ES

#### Scenario: Usa el primer idioma compatible del navegador
- **Dado** un navegador cuyo primer idioma compatible es PT y no existe preferencia explícita
- **Cuando** se ejecuta la resolución pura
- **Entonces** el locale lógico resuelto es PT

#### Scenario: Usa país aproximado sin servicio nuevo
- **Dado** que existe un país aproximado ya disponible sin crear un servicio nuevo
- **Cuando** se ejecuta la resolución pura
- **Entonces** el país puede participar conforme a la normalización documentada, sin almacenarse

#### Scenario: Hace fallback a English
- **Dado** un idioma y un país desconocidos
- **Cuando** se ejecuta la resolución pura
- **Entonces** el locale lógico resuelto es `en-US`, equivalente a EN por defecto

### Requirement: Separa locale lógico de disponibilidad efectiva
El sistema SHALL conservar el locale lógico solicitado aunque su catálogo esté
incompleto y SHALL exponer por separado el idioma operativo existente. Solo un
locale marcado completo SHALL poder activarse; ES, PT y EN SHALL probarse con
fixtures de contrato sin declarar completos los diccionarios posteriores.

#### Scenario: Conserva preferencia mientras usa idioma operativo existente
- **Dado** que existen tres locales lógicos, incluidos ES, PT y EN, y el locale resuelto aún no está completo hasta #68
- **Cuando** se obtiene la resolución
- **Entonces** se conserva la preferencia lógica sin sobrescribirla y se muestra el idioma operativo existente

#### Scenario: Activa un locale cuando está completo
- **Dado** que un locale resuelto pasa a estar completo
- **Cuando** se inicia la aplicación de nuevo o se realiza un cambio manual
- **Entonces** se aplica ese locale

#### Scenario: Valida los tres locales con fixtures
- **Dado** que los diccionarios de fases posteriores aún pueden no estar completos
- **Cuando** se prueban los escenarios del resolver
- **Entonces** ES, PT y EN se validan con fixtures sin exigir diccionarios completos posteriores

### Requirement: Expone un selector accesible y emite el cambio de idioma
El selector SHALL aparecer en el encabezado y en ajustes con los endónimos
`Español`, `Português (Brasil)` y `English`. SHALL activar únicamente locales
completos, ser operable por teclado, toque y lector de pantalla, y emitir un
evento de cambio al aplicar una selección manual. El evento SHALL permitir que
una futura capa de narración cancele audio posterior, sin exigir audio real ni
cancelación en este Change.

#### Scenario: Muestra endónimos en superficies autorizadas
- **Dado** que el selector aparece en el encabezado y en ajustes
- **Cuando** se muestran sus opciones
- **Entonces** usa exactamente `Español`, `Português (Brasil)` y `English`

#### Scenario: No activa locales incompletos
- **Dado** que hay locales asignados, ya completos y otros incompletos
- **Cuando** se presenta o se cambia el idioma
- **Entonces** solo se activan los locales completos, los incompletos se validan con fixtures y no se declaran listos prematuramente

#### Scenario: Mantiene accesibilidad
- **Dado** un usuario que utiliza teclado, toque o lector de pantalla
- **Cuando** usa el selector de idioma
- **Entonces** el selector es accesible y cada opción comunica su nombre y estado

#### Scenario: Emite el evento manual
- **Dado** que el usuario cambia manualmente el idioma
- **Cuando** el cambio se aplica
- **Entonces** se emite un evento de cambio de idioma sin exigir audio real ni cancelación de narración

### Requirement: La entrega de idioma respeta privacidad, editorial y alcance
La resolución SHALL no obtener ni almacenar datos de ubicación. El Change SHALL
reutilizar los diccionarios y referencias TSV/MP3 aprobados sin recontar,
producir, sintetizar, transcribir ni usar TTS/STT en runtime; la comprobación de
transporte o integridad de MP3 queda limitada a #75–78. SHALL conservar el juego
equivalente en texto, el orden FIFO `#53 → #58 → #59 → #62 → #67 → #68`, el
alcance Pilopia/multiplo y QA local sintético con red externa bloqueada.

#### Scenario: No obtiene ubicación
- **Dado** el proceso de resolución de idioma
- **Cuando** determina el locale
- **Entonces** no usa GPS ni almacena IP o país

#### Scenario: No reabre la aprobación de audio
- **Dado** el inventario aprobado de 1.923 MP3 de ElevenLabs, 641 por idioma, y sus referencias TSV y MP3
- **Cuando** se trabaja en este cambio
- **Entonces** no se vuelven a contar, producir, sintetizar, transcribir ni usar TTS/STT en runtime, no se crean archivos ficticios ni se sustituye un idioma, y el texto equivalente y el juego siguen funcionando ante falta de audio

#### Scenario: Limita la comprobación de MP3
- **Dado** que los consumidores del TSV comprueban su propio acceso editorial
- **Cuando** se valida este cambio
- **Entonces** solo #75–78 comprueban transporte e integridad de MP3 concretos, sin reabrir la aprobación del lote

#### Scenario: Mantiene QA local y FIFO
- **Dado** que las validaciones requieren mocks y datos sintéticos y que el predecesor inmediato es #58
- **Cuando** se ejecutan las pruebas y se prepara la entrega
- **Entonces** la red externa permanece bloqueada, no se usan datos infantiles reales, no se reabre #53 ni #11 y no se despliega
