# editorial-voice-mapping Specification

## Purpose

Define el glosario y la trazabilidad editorial entre vistas, eventos, claves y audio aprobado, manteniendo separado el texto visible del TSV canónico y dejando el juego funcional sin importar ni producir audio.

## Requirements

### Requirement: La documentación editorial separa glosario, UI y voz

El Change SHALL entregar un glosario `es-419` y una matriz `vista/evento → clave → audio_id` para eventos existentes. La matriz SHALL indicar explícitamente cuando no corresponde audio; no SHALL inventar eventos, claves o `audio_id`, y SHALL conservar la terminología de producto y las variables matemáticas.

#### Scenario: Se traza un evento existente
- **DADO** un evento real de bienvenida, fase, ayuda, reto, recompensa, vestuario, adulto, autenticación, offline o accesibilidad
- **CUANDO** se consulta la documentación editorial
- **ENTONCES** se encuentra su vista, evento, clave `es-419` y el `audio_id` canónico solo si existe, o una marca explícita de que no corresponde

#### Scenario: No se traza un evento inexistente
- **DADO** una fila propuesta para un evento que no existe en la aplicación
- **CUANDO** se valida la matriz
- **ENTONCES** la fila se rechaza y no crea un evento, clave ni ID ficticio

### Requirement: El TSV canónico se consume con columnas independientes

Cuando el acceso editorial autorizado al TSV esté disponible, los guiones de voz SHALL usar por separado las columnas `id`, `texto_es_original` y `texto_es_tts_v4`. `texto_es_original` SHALL representar el texto editorial original y `texto_es_tts_v4` SHALL representar exclusivamente el guion TTS v4; ninguna de esas columnas SHALL sustituir o confundirse con el texto visible de UI.

#### Scenario: Se generan columnas editoriales separadas
- **DADO** una fila sintética del TSV con `id`, `texto_es_original` y `texto_es_tts_v4`
- **CUANDO** se prepara la documentación de voz
- **ENTONCES** cada valor queda en su columna correspondiente, el texto visible conserva su clave/cadena de UI y no se mezclan original, TTS y UI

#### Scenario: Se informa un fallo de acceso al TSV
- **DADO** que el acceso autorizado al TSV falla
- **CUANDO** se registra el resultado editorial
- **ENTONCES** se informa la URL canónica y el error exacto, y las cadenas de UI que no dependen del TSV continúan validándose sin bloqueo

### Requirement: El audio es solo una referencia aprobada y opcional

La integración SHALL conservar las referencias canónicas del TSV y de la carpeta MP3, no SHALL importar binarios, producir, sintetizar, transcribir o transportar MP3 en este Change, y no SHALL usar TTS o STT en runtime. Ante audio faltante o inaccesible, SHALL conservarse el texto equivalente y el juego funcional; el transporte e integridad de MP3 concretos quedan fuera hasta #75–78.

#### Scenario: Falta una referencia de audio
- **DADO** que un `audio_id` aprobado no tiene archivo accesible
- **CUANDO** ocurre el evento asociado
- **ENTONCES** se registra URL, ID, locale y error específico, se muestra el texto equivalente y la interacción continúa sin generar o importar audio

#### Scenario: Se respeta el límite de MP3
- **DADO** el inventario aprobado de 1.923 MP3, 641 por idioma
- **CUANDO** se valida este Change
- **ENTONCES** no se vuelve a contar ni auditar el lote, no se crean archivos ficticios y solo #75–78 puede comprobar transporte o integridad de MP3 concretos

### Requirement: La matriz respeta los eventos reales de voz y el fallback

La matriz SHALL cubrir únicamente eventos existentes de bienvenida, continuidad, fases, consignas, ayudas, retos, aciertos, errores, recompensas, vestuario, cierre y estados adultos cuando ya estén presentes. La resolución SHALL permitir `audio_id` opcional y SHALL mantener texto visible y navegación cuando no haya voz.

#### Scenario: Un evento con audio conserva texto y navegación
- **DADO** un evento existente con `audio_id` canónico
- **CUANDO** el clip falta, falla o el navegador rechaza la reproducción
- **ENTONCES** permanece visible el texto `es-419`, la navegación y la imagen equivalente, sin voz robótica ni bloqueo

#### Scenario: Un evento sin audio no se inventa
- **DADO** un evento real sin referencia de audio aprobada
- **CUANDO** se prepara la matriz
- **ENTONCES** se registra sin `audio_id`, se conserva el texto visible y no se solicita ni sintetiza un audio nuevo

### Requirement: La integración editorial no altera alcance ni datos

La documentación y sus validaciones SHALL limitarse a Pilopia/multiplo como PWA autónoma, con invitado gratuito, datos sintéticos y red externa bloqueada. No SHALL modificar la URL pública como ruta física, base path, Pages, DNS, Cloudflare, workflows, API común, otros repositorios o mini me, ni desplegar.

#### Scenario: Se valida el insumo sin llamadas públicas
- **DADO** un fixture editorial y un mock de acceso autorizado
- **CUANDO** se ejecuta la validación local
- **ENTONCES** no se navega al TSV, carpeta MP3, API pública o sitios públicos desde las pruebas, no se usan datos infantiles reales y el resultado no afirma despliegue
