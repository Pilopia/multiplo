# offline-audio-cache Specification

## Purpose

Define una cache local de clips de narración que permita continuar una sesión sin red, controle versión, cuota y peso, y se recupere de invalidaciones o fallos sin ocultar el texto equivalente.

## Requirements

### Requirement: Cachea clips locales con identidad y versión

La aplicación SHALL identificar cada entrada cacheada por versión de manifiesto, locale y `audio_id`, conservar el hash/bytes declarados cuando estén disponibles y limitar la precarga a una estrategia acotada o a recursos solicitados por demanda. SHALL mantener el texto y la navegación funcionales aunque una entrada no pueda cachearse.

#### Scenario: Reproduce audio local durante una sesión offline

- **DADO** que el recurso necesario está cacheado para la versión y locale activos
- **CUANDO** la aplicación queda offline y ocurre el evento asociado
- **ENTONCES** reproduce el clip local sin TTS ni red externa, conserva el texto y no solicita un recurso de otro locale

#### Scenario: Cache inicial o cambio de idioma acotado

- **DADO** que ocurre el primer acceso o un cambio entre `es-419`, `pt-BR` y `en-US`
- **CUANDO** se prepara la cache
- **ENTONCES** no descarga los 1.923 MP3, solo cachea recursos por demanda o mediante una selección acotada y respeta los límites de peso y cuota

#### Scenario: Audio no cacheado conserva la experiencia

- **DADO** que el clip solicitado no existe en la cache local
- **CUANDO** ocurre el evento mientras la aplicación está offline
- **ENTONCES** se conserva el texto equivalente, los controles y el juego invitado, sin TTS, red externa ni reintentos agresivos

### Requirement: Invalida versiones y se recupera de cuota o corrupción

La cache SHALL invalidar de forma selectiva una versión de manifiesto que ya no sea válida, no SHALL borrar entradas de otras versiones o locales sin causa y SHALL poder continuar en memoria o reconstruirse con una estrategia acotada tras cuota insuficiente, corrupción o error de almacenamiento. La recuperación SHALL ser observable y no SHALL bloquear el juego.

#### Scenario: Nueva versión invalida solo lo afectado

- **DADO** que existe una entrada de una versión anterior y un manifiesto nuevo
- **CUANDO** se activa la nueva versión
- **ENTONCES** se rechazan las entradas obsoletas afectadas, se mantienen los datos no afectados y el reproductor solicita la versión vigente sin mezclar clips

#### Scenario: Cuota insuficiente degrada sin perder el juego

- **DADO** que la cuota impide almacenar uno o más clips
- **CUANDO** se actualiza o amplía la cache
- **ENTONCES** se registra la entrada no almacenada y el error de cuota, se conserva el texto y el juego continúa en memoria o con las entradas existentes

#### Scenario: Recuperación tras corrupción o limpieza

- **DADO** que el almacenamiento está corrupto, fue limpiado o contiene una versión incompatible
- **CUANDO** se solicita un clip o se inicia una sesión
- **ENTONCES** la aplicación descarta la entrada inválida de forma controlada, reconstruye solo lo permitido cuando es posible y conserva fallback textual sin red externa

### Requirement: La cache respeta privacidad, transporte y límites del incremento

La cache SHALL ser local al namespace de la aplicación y no SHALL contener datos infantiles, credenciales, perfiles mezclados ni nuevos campos de sincronización. La validación SHALL usar manifiestos locales de #76–78, fixtures y mocks con red externa bloqueada; no SHALL descargar desde Drive, producir audio, usar TTS/STT en runtime, cambiar infraestructura ni desplegar.

#### Scenario: QA local de cache sin red

- **DADO** un manifiesto local sintético y un ejecutor con red externa bloqueada
- **CUANDO** se validan hit, miss, invalidación, cuota y recuperación
- **ENTONCES** no se contactan Drive, la API pública, el TSV remoto, la carpeta MP3 ni otros sitios, y la evidencia distingue fixture de recurso real

#### Scenario: Separación de locale y perfil

- **DADO** que existen entradas cacheadas para dos locales o namespaces sintéticos
- **CUANDO** se solicita un clip
- **ENTONCES** solo se devuelve la combinación exacta de versión, locale, `audio_id` y namespace, sin sustitución de idioma ni mezcla de perfiles
