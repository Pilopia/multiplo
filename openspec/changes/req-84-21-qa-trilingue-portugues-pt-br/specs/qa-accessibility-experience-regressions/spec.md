# Spec Delta

## ADDED Requirements

### Requirement: La QA portuguesa respeta la dependencia FIFO y el alcance único

La QA del Request #84 SHALL iniciarse únicamente después de integrar el PR del Request #83. SHALL sustituir exclusivamente el fragmento autorizado de #61, no SHALL ejecutar el issue original completo ni incrementos posteriores, y no SHALL reabrir #53 ni sus predecesores. Las referencias históricas a #54, #55, #60, #56 y #61 SHALL interpretarse como incrementos de reemplazo y no como gates adicionales.

#### Scenario: Se bloquea la ejecución antes de integrar #83

- **DADO** que el PR del Request #83 no está integrado
- **CUANDO** se intenta iniciar la QA del Request #84
- **ENTONCES** la ejecución se detiene con un bloqueo concreto y no emite un dictamen para `pt-BR`

#### Scenario: Se conserva la secuencia autorizada

- **DADO** que #83 está integrado y existen referencias históricas a otros issues de la cadena
- **CUANDO** se prepara la QA portuguesa
- **ENTONCES** se ejecuta solo el incremento #84 en orden FIFO, sin reabrir gates históricos ni declarar futuros completados

### Requirement: La matriz real se valida exclusivamente para `pt-BR`

La QA SHALL aplicar el protocolo de #83 únicamente al locale `pt-BR` y SHALL emitir evidencia para la misma matriz real de vistas, eventos, fases, familias, perfiles, gestos, offline, mute, autoplay, claves, parámetros, matemática, lenguaje infantil, `lang`, accesibilidad, ID, locale, hash, decodificación, responsive en 360 px/tablet/escritorio y teclado/toque/lector. No SHALL repetir el QA `es-419` como alcance de este Change.

#### Scenario: El alcance cubre la matriz portuguesa

- **DADO** un candidato local con la matriz real y fixtures contractuales
- **CUANDO** se ejecuta la QA del Request #84
- **ENTONCES** la evidencia enumera las superficies y estados cubiertos para `pt-BR`, distingue hash/decodificación delegados a #75–78 y no presenta una segunda ejecución de QA española

#### Scenario: La matriz no reimporta recursos

- **DADO** que existen manifiestos y recursos locales procedentes de los incrementos previos
- **CUANDO** se cruza la matriz portuguesa
- **ENTONCES** se reutilizan esos insumos sin descargar, reimportar, recontar o acceder a fuentes remotas de TSV/MP3

### Requirement: El recorrido portugués mantiene aislamiento de contenido y audio

Durante un recorrido `pt-BR`, la QA SHALL rechazar cadenas mezcladas, claves ausentes y cualquier `audio_id` o recurso de otro locale. SHALL conservar la marca visible Múltiplo, el juego invitado gratuito y Fola únicamente como identificador técnico legado.

#### Scenario: Se rechaza una mezcla de locales

- **DADO** un recorrido sintético seleccionado como `pt-BR` con una cadena, clave o audio de `es-419` o `en-US`
- **CUANDO** se valida el recorrido
- **ENTONCES** el resultado marca la mezcla como fallo con vista, clave o ID y locale afectados, sin sustituir silenciosamente el idioma

#### Scenario: El recorrido portugués está completo

- **DADO** un recorrido `pt-BR` con catálogos y manifiesto locales completos para las vistas reales
- **CUANDO** se valida con invitado y perfiles sintéticos aislados
- **ENTONCES** no hay claves ausentes, el texto visible y accesible es portugués brasileño, el audio solicitado conserva `pt-BR` y el juego continúa sin cuenta obligatoria

### Requirement: Los fallos de clip o red degradan de forma accesible y trazable

Ante un fallo de clip, reproducción o red simulado localmente, la QA SHALL comprobar que el texto portugués equivalente, el foco, los controles y la navegación permanecen disponibles. Cada fallo SHALL registrar exactamente la URL cuando exista, el `audio_id`, el locale `pt-BR` y el error, sin reintentos agresivos ni llamada externa.

#### Scenario: Falla un clip portugués

- **DADO** un recurso `pt-BR` ausente, inválido o rechazado por autoplay
- **CUANDO** el jugador continúa mediante gesto, teclado o toque
- **ENTONCES** se mantiene el texto portugués accesible y el juego invitado funciona, mientras la evidencia registra URL si existe, `audio_id`, `pt-BR` y error

#### Scenario: La red externa está bloqueada

- **DADO** un mock local que rechaza cualquier solicitud externa
- **CUANDO** se reproduce el caso de fallo de red durante el recorrido portugués
- **ENTONCES** no se contactan sitios públicos, la API común, TSV ni Drive, no se reintenta agresivamente y el diagnóstico conserva el error local reproducible

### Requirement: El dictamen portugués se basa en evidencia local

La entrega SHALL emitir exactamente un dictamen independiente `APTO` o `NO APTO` para `pt-BR`, sustentado en comandos, resultados, fixtures, viewports, semillas cuando apliquen y bloqueos concretos. No SHALL declarar realizado lo que no se ejecutó ni certificar aprendizaje, producción o despliegue.

#### Scenario: Se informa un resultado apto

- **DADO** que todos los casos del alcance portugués tienen resultados locales aprobados y no existen bloqueos abiertos
- **CUANDO** se prepara el informe del Request #84
- **ENTONCES** se emite `APTO` para `pt-BR` con la evidencia reproducible y la trazabilidad a #83 y al issue original

#### Scenario: Se informa un resultado no apto

- **DADO** que al menos un caso del alcance portugués falla o no pudo ejecutarse
- **CUANDO** se prepara el informe del Request #84
- **ENTONCES** se emite `NO APTO` para `pt-BR`, se conserva la evidencia del fallo o bloqueo y no se oculta como resultado de otro locale

### Requirement: La ejecución conserva el contrato transversal del producto

La QA SHALL tratar `https://pilopia.com/multiplo/` como acceso externo ya resuelto y no como carpeta física o base path. SHALL limitarse a Pilopia/multiplo y su PWA autónoma, usar mocks y datos sintéticos con red externa bloqueada, no desplegar ni modificar Pages, DNS, Cloudflare, workflows, API común, otros repositorios o mini me, y SHALL mantener las nuevas claves o textos cubiertos simultáneamente en `es-419`, `pt-BR` y `en-US` cuando el Change los introduzca.

#### Scenario: Se valida sin ampliar el sistema

- **DADO** el repositorio autónomo y sus contratos locales
- **CUANDO** se ejecuta y entrega la QA portuguesa
- **ENTONCES** no se modifican infraestructura, publicación, API, otros repositorios o mini me, no se despliega y se usan únicamente datos sintéticos sin datos infantiles reales

#### Scenario: El inventario de audio queda fuera del QA

- **DADO** el inventario aprobado de 1.923 MP3 y sus 641 registros por idioma
- **CUANDO** se valida el recorrido `pt-BR`
- **ENTONCES** el inventario no se vuelve a contar, no se producen ni sintetizan audios, no se usa TTS/STT en runtime, se conserva el texto ante ausencia y el TSV permanece independiente
