# Spec Delta

## ADDED Requirements

### Requirement: La QA inglesa respeta la dependencia FIFO y el alcance autorizado

La QA del Request #85 SHALL iniciarse únicamente después de integrar el PR del Request #84. SHALL sustituir exclusivamente el fragmento autorizado de #61, no SHALL ejecutar el issue original completo ni incrementos posteriores, no SHALL reabrir #53 ni sus predecesores, y las referencias históricas a #54, #55, #60, #56 y #61 SHALL interpretarse como incrementos de reemplazo y no como gates adicionales.

#### Scenario: Se bloquea la ejecución antes de integrar #84

- **DADO** que el PR del Request #84 no está integrado
- **CUANDO** se intenta iniciar la QA del Request #85
- **ENTONCES** la ejecución se detiene con un bloqueo concreto y no emite un dictamen para `en-US`

#### Scenario: Se conserva la secuencia autorizada

- **DADO** que #84 está integrado y existen referencias históricas a otros issues de la cadena
- **CUANDO** se prepara la QA inglesa
- **ENTONCES** se ejecuta solo el incremento #85 en orden FIFO, sin reabrir gates históricos ni declarar futuros completados

### Requirement: La matriz real se valida exclusivamente para `en-US`

La QA SHALL aplicar únicamente a `en-US` el protocolo de #83 y SHALL producir evidencia de la misma matriz real de vistas, eventos, fases, familias, perfiles, gestos, offline, mute, autoplay, claves, parámetros, matemática, lenguaje infantil, `lang`, accesibilidad, ID, locale, hash, decodificación, responsive a 360 px/tablet/escritorio y teclado/toque/lector. No SHALL repetir QA de `es-419` ni `pt-BR` como alcance de este Change. Hash, bytes, formato y decodificación de MP3 SHALL permanecer delegados a #75–78.

#### Scenario: El alcance cubre la matriz inglesa

- **DADO** un candidato local con la matriz real y fixtures contractuales
- **CUANDO** se ejecuta la QA del Request #85
- **ENTONCES** la evidencia enumera las superficies y estados cubiertos para `en-US`, distingue las comprobaciones delegadas a #75–78 y no presenta una segunda ejecución de QA española o portuguesa

#### Scenario: La matriz no reimporta recursos

- **DADO** que existen manifiestos y recursos locales procedentes de los incrementos previos
- **CUANDO** se cruza la matriz inglesa
- **ENTONCES** se reutilizan esos insumos sin descargar, reimportar, recontar ni acceder a fuentes remotas de TSV/MP3

### Requirement: El recorrido inglés mantiene aislamiento de contenido y audio

Durante un recorrido `en-US`, la QA SHALL rechazar cadenas mezcladas, claves ausentes, parámetros incompatibles y cualquier `audio_id` o recurso de otro locale. SHALL conservar la marca visible Múltiplo, el juego invitado gratuito y Fola únicamente como identificador técnico legado.

#### Scenario: Se rechaza una mezcla de locales

- **DADO** un recorrido sintético seleccionado como `en-US` con una cadena, clave o audio de `es-419` o `pt-BR`
- **CUANDO** se valida el recorrido
- **ENTONCES** el resultado marca la mezcla como fallo con vista, clave o ID y locale afectados, sin sustituir silenciosamente el idioma

#### Scenario: El recorrido inglés está completo

- **DADO** un recorrido `en-US` con catálogos y manifiesto locales completos para las vistas reales
- **CUANDO** se valida con invitado y perfiles sintéticos aislados
- **ENTONCES** no hay claves ausentes ni parámetros sin resolver, el texto visible y accesible es inglés estadounidense, el audio solicitado conserva `en-US` y el juego continúa sin cuenta obligatoria

### Requirement: El recorrido inglés degrada clips y red de forma accesible y trazable

Ante un fallo de clip, reproducción o red simulado localmente, la QA SHALL comprobar que el texto inglés equivalente, el foco, los controles y la navegación permanecen disponibles. Cada fallo SHALL registrar exactamente la URL cuando exista, el `audio_id`, el locale `en-US` y el error, sin reintentos agresivos, llamada externa ni sustitución de locale.

#### Scenario: Falla un clip inglés

- **DADO** un recurso `en-US` ausente, inválido o rechazado por autoplay
- **CUANDO** el jugador continúa mediante gesto, teclado o toque
- **ENTONCES** se mantiene el texto inglés accesible y el juego invitado funciona, mientras la evidencia registra URL si existe, `audio_id`, `en-US` y error

#### Scenario: La red externa está bloqueada

- **DADO** un mock local que rechaza cualquier solicitud externa
- **CUANDO** se reproduce el caso de fallo de red durante el recorrido inglés
- **ENTONCES** no se contactan sitios públicos, la API común, TSV ni Drive, no se reintenta agresivamente y el diagnóstico conserva el error local reproducible

### Requirement: El dictamen inglés se basa en evidencia local

La entrega SHALL emitir exactamente un dictamen independiente `APTO` o `NO APTO` para `en-US`, sustentado en comandos, resultados, fixtures, viewports, semillas cuando apliquen y bloqueos concretos. No SHALL declarar realizado lo que no se ejecutó ni certificar aprendizaje, producción o despliegue.

#### Scenario: Se informa un resultado apto

- **DADO** que todos los casos del alcance inglés tienen resultados locales aprobados y no existen bloqueos abiertos
- **CUANDO** se prepara el informe del Request #85
- **ENTONCES** se emite `APTO` para `en-US` con evidencia reproducible y trazabilidad a #84 y al issue original

#### Scenario: Se informa un resultado no apto

- **DADO** que al menos un caso del alcance inglés falla o no pudo ejecutarse
- **CUANDO** se prepara el informe del Request #85
- **ENTONCES** se emite `NO APTO` para `en-US`, se conserva la evidencia del fallo o bloqueo y no se oculta como resultado de otro locale

### Requirement: La QA inglesa conserva el contrato transversal y los límites de recursos

La QA SHALL tratar `https://pilopia.com/multiplo/` como acceso externo ya resuelto y no como carpeta física o base path. SHALL limitarse a Pilopia/multiplo y su PWA autónoma, usar mocks, datos sintéticos y red externa bloqueada, no desplegar ni modificar Pages, DNS, Cloudflare, workflows, API común, otros repositorios o mini me. No SHALL activar tratamiento real de datos infantiles, producir archivos ficticios, usar TTS/STT en runtime ni recontar, auditar, descargar, sintetizar o transcribir el lote aprobado de 1.923 MP3; ante falta de audio SHALL conservar texto equivalente y juego funcional.

#### Scenario: Se valida sin ampliar el sistema

- **DADO** el repositorio autónomo y sus contratos locales
- **CUANDO** se ejecuta y entrega la QA inglesa
- **ENTONCES** no se modifican infraestructura, publicación, API, otros repositorios o mini me, no se despliega y se usan únicamente datos sintéticos con red externa bloqueada

#### Scenario: Se conserva la frontera de recursos

- **DADO** el TSV canónico y el inventario aprobado de 1.923 MP3, 641 por idioma
- **CUANDO** la QA requiere datos editoriales o audio local
- **ENTONCES** el TSV se trata como fuente independiente, #75–78 conserva cualquier comprobación de transporte o integridad de MP3 concretos, los recursos locales se reutilizan sin reabrir la aprobación del lote y cualquier error concreto registra URL, ID, locale y error
