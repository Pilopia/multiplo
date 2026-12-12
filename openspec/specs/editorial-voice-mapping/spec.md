# editorial-voice-mapping Specification

## Purpose

Define el glosario y la trazabilidad editorial entre vistas, eventos, claves y audio aprobado, manteniendo separado el texto visible del TSV canónico y dejando el juego funcional sin importar ni producir audio.

## Requirements

### Requirement: Mapea celebración y vestuario sin inventar audio

La matriz editorial SHALL incluir únicamente eventos reales de logro, celebración, apertura opcional de vestuario, equipar, quitar y continuar, con clave, locale, texto equivalente y `audio_id` canónico opcional. La matriz SHALL registrar cada faltante o discrepancia con URL, ID, locale y error concreto, y SHALL mantener el acceso al TSV separado del acceso a audio, aunque pueda consumir el manifiesto local validado de #75. Para este Change, el mapeo SHALL consumir únicamente entradas válidas cuando el locale solicitado sea `es-419` y SHALL conservar el `audio_id`, texto y contexto de la fila correspondiente.

#### Scenario: Evento con ID canónico

- **DADO** un evento real de celebración o vestuario y una fila disponible del TSV
- **CUANDO** se valida su mapeo
- **ENTONCES** se conservan la URL, el ID, el locale, el texto y el `audio_id` de la fila sin sustituir el texto visible

#### Scenario: ID canónico ausente

- **DADO** un evento real sin ID canónico o con una fila inconsistente
- **CUANDO** se valida el mapeo
- **ENTONCES** se registra URL, ID disponible, locale y error concreto, se conserva el texto equivalente y no se crea un audio ficticio

#### Scenario: Locale español resuelto sin asociación inventada

- **DADO** un evento real del juego con locale `es-419` y una entrada válida del manifiesto
- **CUANDO** se resuelve su audio local
- **ENTONCES** se obtiene el recurso del `audio_id` correcto, con el texto y contexto españoles de la misma fila

#### Scenario: Locale fuera del alcance

- **DADO** una solicitud cuyo locale no es `es-419`
- **CUANDO** se consulta la integración de #76
- **ENTONCES** este Change no altera ni certifica su resolución y no usa sus recursos para satisfacer una solicitud española

### Requirement: Respeta la frontera de recursos del Request #74

La documentación y QA SHALL usar fixtures locales hasta #76–#78 y SHALL consumir únicamente entradas del manifiesto local que hayan sido validadas por #75. No SHALL producir MP3, usar TTS/STT en runtime ni auditar de nuevo el inventario de 1.923 MP3. La ausencia, corrupción o falta de certificación de audio SHALL dejar funcionales el texto español, la navegación y el juego invitado, sin fallback de otro idioma, sustitución de archivo ni reintento agresivo.

#### Scenario: Faltante de audio durante la celebración

- **DADO** que el `audio_id` de la celebración no resuelve en el fixture local
- **CUANDO** se muestra el logro
- **ENTONCES** se conserva el texto equivalente, el juego permite continuar y el faltante queda registrado sin fabricar un archivo

#### Scenario: Discrepancia del recurso español

- **DADO** una fila con ID, texto o contexto incompatible con el evento real
- **CUANDO** se valida el mapeo
- **ENTONCES** se informa la discrepancia individual y no se inventa un `audio_id`, evento o idioma alternativo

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

La integración SHALL conservar las referencias canónicas del TSV y de la carpeta MP3, y podrá consumir únicamente MP3 locales importados y validados por #75. No SHALL producir, sintetizar, transcribir o transportar MP3 fuera de la importación autorizada; no SHALL usar TTS o STT en runtime. Ante audio faltante o inaccesible, SHALL conservarse el texto equivalente y el juego funcional; el transporte e integridad de MP3 concretos quedan limitados a #75–78.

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

La documentación y sus validaciones SHALL limitarse a Pilopia/multiplo como PWA autónoma, con invitado gratuito, datos sintéticos y red externa bloqueada. La integración SHALL conservar la terminología Múltiplo y no SHALL producir audio, usar TTS/STT en runtime, llamar a la API común o auditar producción. No SHALL modificar la URL pública como ruta física, base path, Pages, DNS, Cloudflare, workflows, API común, otros repositorios o mini me, ni desplegar.

#### Scenario: Se valida el insumo sin llamadas públicas
- **DADO** un fixture editorial y un mock de acceso autorizado
- **CUANDO** se ejecuta la validación local
- **ENTONCES** no se navega al TSV, carpeta MP3, API pública o sitios públicos desde las pruebas, no se usan datos infantiles reales y el resultado no afirma despliegue

### Requirement: La matriz asocia eventos de aventura a locuciones canónicas

La documentación editorial SHALL cubrir cada evento de aventura existente de saludo, regreso, fase, plantilla de #52, pista, acierto, error, estrategia, reto, omisión y cierre, y SHALL exportar una fila con evento, plantilla, locale, ID canónico, texto equivalente, contexto y estado. Además SHALL cruzar las familias, fases, retos, logros y vestuario realmente existentes con los manifiestos `es-419`, `pt-BR` y `en-US`, distinguiendo `covered`, `missing`, `extra`, `invalid` y `not-applicable`. La resolución SHALL consumir los contratos reales de #53 y el TSV canónico como insumo editorial independiente, sin sustituir el texto visible ni generar clips.

#### Scenario: Mapea un evento existente
- **DADO** un evento real de aventura y una fila editorial válida de su locale activo
- **CUANDO** se valida y exporta la matriz
- **ENTONCES** la fila conserva el evento, plantilla, locale, ID canónico, texto equivalente, contexto y estado, sin modificar el texto de UI ni crear audio

#### Scenario: Conserva los límites de audio durante el mapeo
- **DADO** el inventario aprobado y las referencias editoriales del TSV y de la carpeta MP3
- **CUANDO** se prepara o valida la matriz
- **ENTONCES** no se cuentan nuevamente los MP3, no se descargan ni reproducen, no se producen ni sintetizan clips y el transporte o integridad de MP3 queda fuera hasta #75–78

#### Scenario: Registra cobertura pendiente por locale

- **DADO** un evento real sin clip, con ID extra o con una entrada inválida en uno de los tres manifiestos
- **CUANDO** se cruza la matriz real
- **ENTONCES** se registra evento, locale, ID disponible y error concreto, se marca la cobertura pendiente o discrepante y no se certifica como completa

### Requirement: Las discrepancias editoriales son concretas y no inventan asociaciones

La validación SHALL registrar toda fila cuyo evento no exista, cuyo ID no esté asociado o cuyo texto/locale no pueda resolverse con el contrato, identificando evento, ID, locale, texto y error concreto. Una discrepancia SHALL impedir inventar IDs, audio o idioma y SHALL conservar el texto equivalente y el juego funcional ante falta de audio.

#### Scenario: Registra un evento sin asociación
- **DADO** un evento existente sin ID canónico o un ID no asociado al evento y locale
- **CUANDO** se valida la matriz
- **ENTONCES** se registra una discrepancia con evento, ID, locale, texto y error concreto, sin inventar una asociación ni un clip

#### Scenario: Mantiene el fallback ante una discrepancia
- **DADO** una discrepancia o un recurso de audio ausente durante un evento del juego
- **CUANDO** el jugador continúa con teclado, toque o clic
- **ENTONCES** el texto equivalente, la navegación, el modo invitado y la actividad permanecen funcionales sin reintentos agresivos ni dependencia de audio

#### Scenario: Informa un fallo del insumo TSV
- **DADO** que el acceso editorial autorizado al TSV falla
- **CUANDO** se prepara la evidencia del mapeo
- **ENTONCES** se registra la URL, el ID, el locale y el error exacto, y las validaciones locales independientes continúan con fixtures sintéticos sin llamadas externas

### Requirement: El mapeo deja una extensión para logros y recompensas futuras

El contrato editorial SHALL dejar una interfaz o forma de extensión para asociar eventos futuros de logros y recompensas sin exigir su implementación en este incremento. La extensión SHALL ser optativa y no SHALL declarar completados #74 ni incrementos posteriores.

#### Scenario: Se reserva la extensión sin implementarla
- **DADO** que los eventos de logros y recompensas todavía no están implementados
- **CUANDO** termina este incremento
- **ENTONCES** existe un contrato de extensión documentado que no exige filas ni comportamiento de #74, y la matriz actual solo cubre eventos existentes

### Requirement: La validación editorial respeta la frontera del incremento

La matriz y sus validaciones SHALL limitarse a Pilopia/multiplo, seguir el orden FIFO con #74 como predecesor integrado y sustituir exclusivamente el fragmento correspondiente de #60. SHALL usar mocks, datos sintéticos y red externa bloqueada en QA, sin modificar infraestructura, despliegue, otros repositorios, mini me o la API pública.

#### Scenario: Mantiene dependencia y alcance
- **DADO** que #74 es el predecesor inmediato y que #11 permanece disabled
- **CUANDO** se prepara o verifica este Change
- **ENTONCES** se respeta el orden FIFO, no se reabre #53 ni sus predecesores, no se ejecuta el issue original completo ni incrementos posteriores, y solo se sustituye el fragmento autorizado de #60

#### Scenario: QA local permanece aislado
- **DADO** un fixture de eventos y contratos para los locales exigibles
- **CUANDO** se ejecuta la validación local
- **ENTONCES** la red externa permanece bloqueada, no se usan datos infantiles reales ni se navega a Drive, MP3, API pública o sitios públicos, y no se declara despliegue

### Requirement: Mapea eventos ingleses a su audio aprobado sin sustituir idioma

La matriz de voz SHALL mapear cada evento real cubierto por el lote `en-US` a su ID, texto, contexto, locale y ruta aprobados. Una resolución inglesa SHALL devolver únicamente el recurso cuyo ID y locale fueron solicitados y SHALL conservar el texto equivalente cuando el recurso no esté disponible.

#### Scenario: Evento inglés resoluble

- **DADO** un evento real con `audio_id` y locale `en-US` presentes en el manifiesto validado
- **CUANDO** se solicita su mapeo
- **ENTONCES** se devuelve únicamente la ruta del clip inglés correspondiente, con su texto y contexto, sin consultar ni mapear `es-419`, `pt-BR` u otro ID

#### Scenario: Evento inglés no resoluble

- **DADO** un evento `en-US` sin ruta válida o con un registro inválido
- **CUANDO** se solicita su mapeo
- **ENTONCES** se devuelve ausencia controlada, el texto equivalente en inglés permanece disponible y el diagnóstico identifica URL, ID, locale y error
