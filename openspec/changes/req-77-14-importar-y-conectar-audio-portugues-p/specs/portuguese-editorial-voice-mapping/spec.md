# Spec Delta

## MODIFIED Requirements

### Requirement: El audio portugués es opcional y no se produce en este Change

La integración SHALL conservar referencias editoriales y `audio_id` aprobados y, dentro del alcance de #77, podrá importar únicamente los 641 MP3 `pt-BR` aprobados por el TSV y la carpeta autorizados, sin fabricar, producir, sintetizar, transcribir ni usar TTS/STT en runtime. Ante audio faltante, corrupto o inaccesible, SHALL permanecer el texto equivalente y el juego funcional; el transporte e integridad de MP3 concretos SHALL limitarse a #75–#78, sin reabrir la aprobación del inventario.

#### Scenario: Falta un audio portugués
- **DADO** que un `audio_id` aprobado no tiene archivo accesible
- **CUANDO** ocurre el evento asociado en `pt-BR`
- **ENTONCES** se registra URL/ID/locale/error concreto, se muestra el texto equivalente y la interacción continúa sin generar ni importar audio

#### Scenario: Se importa el lote portugués aprobado
- **DADO** el TSV canónico y el conjunto aprobado de 641 MP3 `pt-BR`
- **CUANDO** se ejecuta la importación local
- **ENTONCES** cada recurso válido queda en el manifiesto con ID, texto, contexto, hash, duración y ruta, se conservan los originales y no se reaudita el inventario de 1.923 MP3

#### Scenario: Se respeta el límite del lote aprobado
- **DADO** el inventario aprobado de 1.923 MP3 de ElevenLabs, 641 por idioma
- **CUANDO** se valida este Change
- **ENTONCES** no se vuelve a contar ni auditar el lote, no se crean archivos ficticios y solo #75–#78 comprueba transporte o integridad de MP3 concretos

## ADDED Requirements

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
