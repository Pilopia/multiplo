# portuguese-editorial-voice-mapping Specification

## Purpose

Define el glosario y la trazabilidad editorial de eventos existentes en portugués brasileño, separando UI, TSV y referencias de audio para que la experiencia conserve texto y navegación sin depender de binarios o TTS en runtime.

## Requirements

### Requirement: La matriz portuguesa traza solo eventos existentes

El Change SHALL entregar un glosario `pt-BR` y una matriz `vista/evento → clave → audio_id` para los eventos reales cubiertos por #62. La matriz SHALL conservar la terminología, indicar explícitamente cuando no corresponde audio y rechazar eventos, claves o `audio_id` inventados.

#### Scenario: Se traza un evento real
- **DADO** un evento existente de bienvenida, fase, consigna, ayuda, reto, acierto, error, recompensa, cierre, adulto, offline o accesibilidad
- **CUANDO** se consulta la matriz editorial portuguesa
- **ENTONCES** se encuentra su vista, evento, clave `pt-BR` y el `audio_id` canónico solo si existe, o una marca explícita de que no corresponde

#### Scenario: Se rechaza un evento inexistente
- **DADO** una fila propuesta para un evento, clave o `audio_id` que no existe en la aplicación o en el catálogo aprobado
- **CUANDO** se valida la matriz
- **ENTONCES** la fila falla con un diagnóstico y no crea contenido ficticio

### Requirement: El TSV canónico mantiene columnas independientes

Cuando el acceso editorial autorizado esté disponible, la integración SHALL usar por separado las columnas `id`, `pt_BR` y `texto_pt_BR_tts_v4` del TSV canónico. `pt_BR` SHALL representar el texto visible/editorial portugués y `texto_pt_BR_tts_v4` SHALL representar exclusivamente el guion TTS; ninguna columna SHALL sustituir ni confundirse con otra.

#### Scenario: Se separan UI, editorial y TTS
- **DADO** una fila sintética con `id`, `pt_BR` y `texto_pt_BR_tts_v4`
- **CUANDO** se prepara la documentación de voz
- **ENTONCES** cada valor queda en su campo correspondiente, la UI conserva su clave/cadena y no se mezclan texto visible, original portugués y guion TTS

#### Scenario: Se registra un fallo de acceso al TSV
- **DADO** que falla el acceso autorizado al TSV de Drive
- **CUANDO** se registra el resultado editorial
- **ENTONCES** se informa la URL canónica, el ID/locale afectado y el error exacto, mientras las cadenas no dependientes del TSV continúan validándose

### Requirement: El audio portugués es opcional y no se produce en este Change

La integración SHALL conservar referencias editoriales y `audio_id` aprobados y, dentro del alcance de #77, podrá importar únicamente los 641 MP3 `pt-BR` aprobados por el TSV y la carpeta autorizados, sin fabricar, producir, sintetizar, transcribir ni usar TTS/STT en runtime. Ante audio faltante, corrupto o inaccesible, SHALL permanecer el texto equivalente y el juego funcional; el transporte e integridad de MP3 concretos SHALL limitarse a #75–#78, sin reabrir la aprobación del inventario.

#### Scenario: Falta un audio portugués
- **DADO** que un `audio_id` aprobado no tiene archivo accesible
- **CUANDO** ocurre el evento asociado en `pt-BR`
- **ENTONCES** se registra URL/ID/locale/error concreto, se muestra el texto equivalente y la interacción continúa sin generar ni importar audio

#### Scenario: Se respeta el límite del lote aprobado
- **DADO** el inventario aprobado de 1.923 MP3 de ElevenLabs, 641 por idioma
- **CUANDO** se valida este Change
- **ENTONCES** no se vuelve a contar ni auditar el lote, no se crean archivos ficticios y solo #75–78 comprueba transporte o integridad de MP3 concretos

#### Scenario: Se importa el lote portugués aprobado

- **DADO** el TSV canónico y el conjunto aprobado de 641 MP3 `pt-BR`
- **CUANDO** se ejecuta la importación local
- **ENTONCES** cada recurso válido queda en el manifiesto con ID, texto, contexto, hash, duración y ruta, se conservan los originales y no se reaudita el inventario de 1.923 MP3

#### Scenario: Se respeta el límite del lote aprobado

- **DADO** el inventario aprobado de 1.923 MP3 de ElevenLabs, 641 por idioma
- **CUANDO** se valida este Change
- **ENTONCES** no se vuelve a contar ni auditar el lote, no se crean archivos ficticios y solo #75–#78 comprueba transporte o integridad de MP3 concretos

### Requirement: La matriz preserva fallback y navegación

La resolución SHALL usar `audio_id` opcional únicamente para eventos existentes y SHALL mantener texto visible, foco, navegación y actividad cuando no haya audio o el navegador rechace la reproducción. No SHALL inventar una narración futura ni una ruta TTS/STT.

#### Scenario: Un evento con audio conserva texto y navegación
- **DADO** un evento `pt-BR` con referencia canónica de audio
- **CUANDO** el clip falta, falla o el navegador rechaza reproducirlo
- **ENTONCES** permanece visible el texto portugués, la navegación y la interacción equivalente sin voz robótica ni bloqueo

#### Scenario: Un evento sin audio no solicita un recurso nuevo
- **DADO** un evento real sin referencia de audio aprobada
- **CUANDO** se prepara o ejecuta la matriz
- **ENTONCES** se registra sin `audio_id`, se conserva el texto visible y no se solicita ni sintetiza un audio nuevo

### Requirement: La integración portuguesa conecta el manifiesto local sin sustituir idiomas

La matriz SHALL asociar cada `audio_id` portugués aprobado con su texto y contexto `pt-BR` y SHALL resolverlo desde el manifiesto local. La integración española SHALL permanecer sin modificaciones; una solicitud `pt-BR` SHALL no usar recursos `es-419`, `en-US` ni otro locale.

#### Scenario: ID compartido resuelve portugués

- **DADO** un ID presente en los manifiestos español y portugués
- **CUANDO** se selecciona `pt-BR`
- **ENTONCES** la resolución devuelve el recurso portugués y conserva intacta la asociación española

#### Scenario: Recurso portugués no resuelve por otro idioma

- **DADO** un ID `pt-BR` ausente o inválido
- **CUANDO** se solicita su narración
- **ENTONCES** se muestra el texto portugués equivalente, se registra el error y no se consulta ni reproduce un locale alternativo

### Requirement: La integración editorial mantiene los límites de Pilopia/multiplo

La documentación y sus validaciones SHALL limitarse a la PWA autónoma Pilopia/multiplo, con invitado gratuito, fixtures sintéticos y red externa bloqueada. No SHALL modificar la URL pública como ruta física, base path, Pages, DNS, Cloudflare, workflows, API común, otros repositorios o mini me, ni desplegar.

#### Scenario: Se valida el TSV con mocks sin llamadas públicas
- **DADO** un fixture portugués y un mock de acceso editorial autorizado
- **CUANDO** se ejecuta la validación local
- **ENTONCES** no se navega al TSV, carpeta MP3, API pública ni sitios públicos, no se usan datos infantiles reales y el resultado no afirma despliegue
