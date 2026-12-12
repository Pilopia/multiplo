# Spec Delta

## ADDED Requirements

### Requirement: Mapea celebración y vestuario sin inventar audio
La matriz editorial SHALL incluir únicamente eventos reales de logro, celebración, apertura opcional de vestuario, equipar, quitar y continuar, con clave, locale, texto equivalente y `audio_id` canónico opcional. La matriz SHALL registrar cada faltante o discrepancia con URL, ID, locale y error concreto, y SHALL mantener el acceso al TSV separado del acceso a audio.

#### Scenario: Evento con ID canónico
- **DADO** un evento real de celebración o vestuario y una fila disponible del TSV
- **CUANDO** se valida su mapeo
- **ENTONCES** se conservan la URL, el ID, el locale, el texto y el `audio_id` de la fila sin sustituir el texto visible

#### Scenario: ID canónico ausente
- **DADO** un evento real sin ID canónico o con una fila inconsistente
- **CUANDO** se valida el mapeo
- **ENTONCES** se registra URL, ID disponible, locale y error concreto, se conserva el texto equivalente y no se crea un audio ficticio

### Requirement: Respeta la frontera de recursos del Request #74
La documentación y QA SHALL usar fixtures locales hasta #76–#78, no importar ni producir MP3, no usar TTS/STT en runtime y no auditar de nuevo el inventario de 1.923 MP3. La ausencia de audio SHALL dejar funcional el texto y la navegación.

#### Scenario: Faltante de audio durante la celebración
- **DADO** que el `audio_id` de la celebración no resuelve en el fixture local
- **CUANDO** se muestra el logro
- **ENTONCES** se conserva el texto equivalente, el juego permite continuar y el faltante queda registrado sin fabricar un archivo

