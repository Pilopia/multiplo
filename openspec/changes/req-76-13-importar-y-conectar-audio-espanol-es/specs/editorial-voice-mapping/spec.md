# Spec Delta

## ADDED Requirements

### Requirement: Conecta el manifiesto local únicamente para es-419

El mapeo editorial SHALL consumir las entradas válidas del manifiesto local únicamente cuando el locale solicitado sea `es-419`. SHALL conservar el `audio_id`, texto y contexto de la fila correspondiente y SHALL no seleccionar una entrada de otro idioma ni inventar asociaciones.

#### Scenario: Resolver español con ID correcto

- **DADO** un evento real del juego con locale `es-419` y una entrada válida del manifiesto
- **CUANDO** se resuelve su audio local
- **ENTONCES** se obtiene el recurso del `audio_id` correcto, con el texto y contexto españoles de la misma fila

#### Scenario: Otros locales quedan fuera del Change

- **DADO** una solicitud cuyo locale no es `es-419`
- **CUANDO** se consulta la integración de #76
- **ENTONCES** este Change no altera ni certifica su resolución y no usa sus recursos para satisfacer una solicitud española

### Requirement: Conserva texto y navegación ante discrepancias españolas

Cuando falte, sea corrupto o no esté certificado un recurso `es-419`, el mapeo SHALL conservar el texto español equivalente, la navegación y el juego invitado funcionales. SHALL registrar el error exacto con URL, `audio_id`, locale y causa, sin fallback de otro idioma, sustitución de archivo ni reintento agresivo.

#### Scenario: Audio español ausente

- **DADO** un evento `es-419` cuyo archivo asociado está ausente o no decodifica
- **CUANDO** el juego solicita el evento
- **ENTONCES** muestra el texto español equivalente, registra la discrepancia concreta, no usa audio de otro locale y permite continuar

#### Scenario: Error de asociación

- **DADO** una fila con ID, texto o contexto incompatible con el evento real
- **CUANDO** se valida el mapeo
- **ENTONCES** se informa la discrepancia individual y no se inventa un `audio_id`, evento o idioma alternativo

### Requirement: Respeta el límite editorial y operativo del incremento

La integración SHALL permanecer dentro de Pilopia/multiplo, conservar la terminología Múltiplo y el acceso gratuito como invitado, y no SHALL producir audio, usar TTS/STT en runtime, llamar a la API común, cambiar infraestructura o auditar producción.

#### Scenario: Integración local sin expansión de alcance

- **DADO** el manifiesto y las matrices editoriales locales del issue #76
- **CUANDO** se revisan la resolución y sus pruebas
- **ENTONCES** se comprueba solo el fragmento `es-419`, con red externa bloqueada y sin cambios de publicación, API, otros repositorios, mini me o despliegue
