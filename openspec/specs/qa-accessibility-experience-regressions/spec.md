# qa-accessibility-experience-regressions Specification

## Purpose

Define la aceptación local y reproducible del recorrido integrado de Múltiplo para comprobar accesibilidad, continuidad, audio degradado y regresiones sin convertir la QA en auditoría editorial, observación infantil o validación contra producción.

## Requirements

### Requirement: La QA consolida el recorrido autorizado y sus dependencias

La QA de #82 SHALL ejecutarse solo después de verificar que el PR de #81 está integrado. SHALL recorrer el flujo de inicio, actividad, transición y vestuario con un adulto y datos sintéticos, consolidar la evidencia de #80 y #81, mantener el juego invitado y no repetir las matrices lingüísticas de #83–85 ni ejecutar el issue original completo. La observación infantil posterior SHALL requerir consentimiento y no SHALL ser un gate técnico.

#### Scenario: Dependencia integrada y alcance único

- **DADO** que #81 está integrado y existen fixtures locales de #80 y #81
- **CUANDO** se inicia la QA de #82
- **ENTONCES** se ejecuta únicamente el recorrido autorizado de #82, se conserva la trazabilidad a los dos QA previos y no se ejecutan #83–85 ni incrementos futuros

#### Scenario: Dependencia ausente bloquea la evidencia

- **DADO** que #81 no está integrado
- **CUANDO** se intenta consolidar la aceptación
- **ENTONCES** se registra el bloqueo concreto y no se presenta la QA como resultado válido de #82

### Requirement: La QA verifica responsive y controles accesibles

La QA SHALL comprobar el recorrido en viewport de 360 px, tablet y escritorio, con teclado y toque. En cada superficie SHALL verificar ausencia de overflow horizontal, controles visibles y accionables, foco de teclado observable, orden de navegación utilizable y alternativa equivalente sin arrastre ni precisión fina. Ninguna acción esencial SHALL depender solo de color, movimiento o audio.

#### Scenario: Recorrido responsive sin desbordamiento

- **DADO** un adulto que recorre inicio, actividad, transición y vestuario en 360 px, tablet y escritorio
- **CUANDO** cambia de fase y orientación de entrada entre teclado y toque
- **ENTONCES** no aparece overflow horizontal, ningún control esencial queda cortado u oculto y el flujo continúa en cada superficie

#### Scenario: Controles operables por teclado y toque

- **DADO** un recorrido con foco de teclado y controles táctiles
- **CUANDO** el adulto navega, responde, repite o continúa
- **ENTONCES** cada acción tiene foco visible y área táctil utilizable, y teclado y toque producen el mismo resultado funcional

### Requirement: Audio alterado conserva texto y continuidad

La QA SHALL probar mute, repetición explícita, recurso ausente, recurso inválido y rechazo de reproducción. Ante cualquier fallo SHALL permanecer visible el texto equivalente, continuar la navegación y conservar disponible el juego invitado; no SHALL haber reintentos automáticos agresivos ni sustitución de locale. Un fallo concreto SHALL registrar URL cuando exista, `audio_id`, locale y error. Si faltan clips reales, la entrega SHALL marcar la experiencia audible como no certificada.

#### Scenario: Mute, repetición y fallo no bloquean

- **DADO** un clip silenciado, ausente o fallido durante una actividad o transición
- **CUANDO** el adulto usa texto, Continuar o Repetir mediante un gesto explícito
- **ENTONCES** el flujo funciona sin solapamiento ni reintento agresivo, el texto equivalente permanece visible y el juego invitado continúa disponible

#### Scenario: Pendiente de audio impide certificar lo audible

- **DADO** que falta un clip real requerido por el recorrido
- **CUANDO** se consolida la aceptación de #82
- **ENTONCES** se registra el pendiente con su diagnóstico y no se certifica la experiencia audible completa

### Requirement: La regresión cubre continuidad, perfiles y vestuario sin alterar invariantes

La QA SHALL conservar cobertura equivalente para inicio, actividad, transición, cierre, continuidad tras recarga o interrupción, cambio de perfil, invitado, aislamiento de datos, recompensas y vestuario. SHALL comprobar que los resultados educativos y cosméticos no se duplican, que el audio fallido no bloquea y que las invariantes de tablas 1–10, semántica `a×b`, desbloqueos no regresivos y ausencia de tabla 11 permanecen intactas.

#### Scenario: Recuperación y vestuario no duplican resultados

- **DADO** un perfil sintético con progreso, evidencia y recompensa local antes de una interrupción
- **CUANDO** se recupera el recorrido y se entra o se omite vestuario
- **ENTONCES** se conserva el estado confirmado, no se duplican resultados ni recompensas y el flujo educativo sigue disponible

#### Scenario: Invitado y perfiles permanecen aislados

- **DADO** un invitado y dos perfiles sintéticos con estados distintos
- **CUANDO** se cambia de contexto durante el recorrido
- **ENTONCES** cada contexto conserva únicamente su propio progreso, historial, preferencias y recompensas, y el invitado continúa sin cuenta obligatoria

### Requirement: La evidencia reemplaza rondas fijas obsoletas sin perder cobertura

La QA SHALL identificar pruebas obsoletas que asuman rondas fijas y reemplazarlas por cobertura equivalente del flujo vigente, sin afirmar que una suite histórica inexistente fue ejecutada. Los comandos reales ejecutados SHALL registrar resultado, código de salida, entorno, fixtures y bloqueos. La evidencia SHALL consolidar AI-01–05 de #80 y #81 sin recontar ni reauditar el inventario aprobado de audio.

#### Scenario: Suite histórica equivalente y reproducible

- **DADO** una prueba histórica de ronda fija y su comportamiento vigente equivalente
- **CUANDO** se ejecutan las suites locales del Change
- **ENTONCES** la evidencia identifica la sustitución, verifica la cobertura equivalente y registra el resultado real del comando sin declarar pruebas no ejecutadas

#### Scenario: Evidencia local sin red ni inventario nuevo

- **DADO** red externa bloqueada, mocks locales y datos sintéticos
- **CUANDO** se genera la evidencia de #82
- **ENTONCES** no se realizan llamadas a producción, API pública, Drive o TSV, no se cuentan de nuevo los 1.923 MP3 y se conserva el juego invitado

### Requirement: La entrega respeta el contrato transversal de repositorio y localización

La QA SHALL limitarse a Pilopia/multiplo y su PWA autónoma. SHALL conservar la URL externa `https://pilopia.com/multiplo/` como acceso resuelto externamente, la API común `https://api.pilopia.com`, la marca Múltiplo y el identificador técnico legado Fola, sin modificar infraestructura, DNS, Cloudflare, Pages, workflows, base path, API, otros repositorios, mini me ni despliegue. Cualquier texto, ayuda o clave de accesibilidad nueva SHALL entregarse simultáneamente en `es-419`, `pt-BR` y `en-US`.

#### Scenario: No se modifica infraestructura ni se despliega

- **DADO** un QA local del repositorio autónomo
- **CUANDO** se ejecutan y documentan las comprobaciones
- **ENTONCES** no se cambia infraestructura o publicación, no se navega a destinos públicos y no se despliega ni se presupone una carpeta física para la URL externa

#### Scenario: Texto equivalente y locales completos

- **DADO** una nueva ayuda o mensaje de accesibilidad necesario para una prueba
- **CUANDO** se incorpora al candidato
- **ENTONCES** existe en `es-419`, `pt-BR` y `en-US`, y el texto sigue disponible aunque falte o esté silenciado el audio

### Requirement: La QA trilingüe es-419 emite evidencia local completa sin reimportación

La QA del issue #83 SHALL ejecutarse después de integrar el PR de #82 y SHALL sustituir exclusivamente el fragmento correspondiente de #61, sin ejecutar el issue original completo, reabrir #53 ni sus predecesores, ni anticipar incrementos posteriores. SHALL recorrer vistas, eventos, fases, familias, perfiles, gestos y estados offline, mute y autoplay con la matriz real, el manifiesto y los recursos locales ya importados. SHALL validar claves, parámetros, matemática, lenguaje infantil, `lang`, accesibilidad, responsive y audio `ID`/locale/error/fallback para `es-419`, `pt-BR` y `en-US` cuando el contrato trilingüe aplique; hash, bytes, formato y decodificación quedan delegados a los incrementos #75–78. SHALL usar mocks, datos sintéticos y red externa bloqueada; no SHALL recontar, producir, sintetizar, transcribir, descargar ni reimportar el inventario aprobado de 1.923 MP3, y solo SHALL comprobar transporte o integridad de MP3 en los incrementos #75–78. Todo error concreto SHALL conservar URL cuando exista, `audio_id`, locale y error. La entrega SHALL emitir un dictamen español APTO o NO APTO basado en evidencia real, sin certificar lo no ejecutado.

#### Scenario: Se respeta la dependencia y la secuencia FIFO

- **DADO** que el PR de #82 está integrado y el fragmento de #61 es el único alcance autorizado
- **CUANDO** se prepara la ejecución de #83
- **ENTONCES** se ejecuta únicamente la QA de #83, no se reabren #53 ni sus predecesores, las referencias históricas a #54, #55, #60, #56 y #61 no se convierten en gates adicionales, y no se declaran incrementos posteriores completados

#### Scenario: El recorrido es-419 no mezcla contratos

- **DADO** un recorrido local por las vistas, eventos, fases, familias, perfiles y gestos de Múltiplo
- **CUANDO** se valida en `es-419`, `pt-BR` y `en-US` según el inventario aplicable
- **ENTONCES** cada clave y parámetro resuelve el locale activo, `lang` es coherente, la matemática y el lenguaje infantil son válidos, no aparecen claves ausentes ni cadenas mezcladas, y la accesibilidad funciona a 360 px, tablet y escritorio mediante teclado y toque

#### Scenario: El lector y la alternativa accesible cubren la misma acción

- **DADO** un control esencial del recorrido que puede probarse con teclado, toque y lector local
- **CUANDO** se ejecuta la comprobación navegable
- **ENTONCES** el foco, nombre accesible, orden, estado y resultado funcional son observables sin depender exclusivamente de color, movimiento, audio o arrastre, y cualquier limitación de validación física queda registrada como pendiente no ejecutada

#### Scenario: Audio fallido conserva texto y juego invitado

- **DADO** un clip ausente, inválido, no decodificable, silenciado o un fallo de red durante el juego
- **CUANDO** se reproduce, repite o continúa mediante un gesto explícito
- **ENTONCES** permanece el texto español accesible, el juego invitado y la navegación siguen funcionando sin reintentos agresivos ni sustitución de locale, y se registra URL cuando exista, `audio_id`, locale y error

#### Scenario: Recursos locales se validan sin reimportar el lote

- **DADO** el manifiesto y los archivos locales ya importados, junto con fixtures sintéticos y red externa bloqueada
- **CUANDO** se comprueba el ID, locale, error y fallback de los recursos aplicables
- **ENTONCES** no se descargan ni reimportan recursos, no se vuelve a contar el inventario de 1.923 MP3, se mantiene separada cualquier fuente TSV, la QA posterior reutiliza los recursos locales sin reabrir la aprobación del lote, y hash, bytes, formato y decodificación permanecen bajo #75–78

#### Scenario: Se conservan las fronteras del contrato transversal

- **DADO** el contrato transversal vigente del 2026-12-11
- **CUANDO** se realiza la QA local
- **ENTONCES** no se modifican infraestructura, DNS, Cloudflare, Pages, workflows, base path, API común, otros repositorios ni mini me, no se despliega ni se navega a sitios públicos, la URL externa no se trata como carpeta física, Múltiplo y Fola conservan sus nombres contractuales y el juego invitado permanece gratuito

#### Scenario: El dictamen distingue APTO, NO APTO y bloqueo

- **DADO** un conjunto de comandos locales, resultados, capturas, trazas y posibles defectos
- **CUANDO** se informa la QA de #83
- **ENTONCES** se emite en español APTO solo con cobertura efectiva de los eventos requeridos, NO APTO con defectos concretos o bloqueo con causa verificable, y nunca se finge certificación de transporte, producción, aprendizaje o trabajo no realizado

#### Scenario: La entrega conserva trazabilidad reproducible

- **DADO** el alcance del issue #83 y el candidato local
- **CUANDO** se prepara la entrega
- **ENTONCES** se conserva la trazabilidad al issue y al PR, se incluyen comandos y resultados reales de las pruebas pertinentes, se registra cualquier bloqueo concreto, y toda nueva clave, texto, ayuda o accesibilidad queda cubierta simultáneamente en `es-419`, `pt-BR` y `en-US`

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

### Requirement: La QA verifica el bloqueo y la resolución del primer ejercicio

La cobertura de este Change SHALL verificar en Chromium/Puppeteer local, con datos sintéticos y red externa bloqueada, los estados inicial, intento bloqueado, error, acierto, respuesta posterior ignorada y avance único. SHALL actualizar la regresión que permitía saltar el calentamiento sin responder y SHALL mantener separada la cobertura de omisión de retos opcionales. El E2E SHALL aceptar `MULTIPLO_STAGING_URL` como base opcional para la ejecución posterior al merge, sin exigir staging antes de PR1 ni invocar manejadores para sustituir la interacción visible.

#### Scenario: La regresión impide saltar el calentamiento
- **DADO** un navegador local con un invitado y una aventura nueva
- **CUANDO** intenta continuar sin responder, se equivoca, acierta y continúa
- **ENTONCES** las dos primeras acciones no cambian el índice, el error no revela la solución, el acierto habilita el avance y una respuesta posterior no altera el resultado

#### Scenario: La interacción es accesible y responsive
- **DADO** el primer ejercicio en 360 px
- **CUANDO** se recorre con Tab y se activan controles con Enter/Espacio
- **ENTONCES** todos los controles esenciales tienen foco y nombre accesibles, no hay overflow horizontal y el recorrido alcanza la siguiente actividad

#### Scenario: La prueba conserva el alcance de staging
- **DADO** que `MULTIPLO_STAGING_URL` está definida en un entorno posterior al merge
- **CUANDO** se inicia el smoke E2E
- **ENTONCES** navega a esa URL base; sin esa variable, el recorrido usa el servidor local y no realiza solicitudes a GitHub Pages, API pública ni staging LAN antes de PR1

### Requirement: La QA verifica producto obligatorio fuera del índice inicial y la regresión negativa

La cobertura SHALL recorrer la entrada normal de aventura en un navegador local con red externa bloqueada y datos sintéticos. SHALL comprobar una actividad de producto en Entrenamiento y otra en Cierre mediante interacción visible, incluyendo fallo, reintento, acierto, avance único y limpieza de feedback; SHALL comprobar además que un ítem de otra familia no es adaptado como multiplicación ni contabilizado como acierto.

#### Scenario: E2E resuelve producto en Entrenamiento y Cierre

- **DADO** un plan sintético con actividades obligatorias de producto en Entrenamiento y Cierre
- **CUANDO** el niño interactúa con la interfaz, falla, reintenta, acierta y continúa en cada actividad
- **ENTONCES** cada fallo conserva la actividad, cada acierto habilita el avance, cada transición ocurre una sola vez y el feedback anterior no aparece en la tarjeta siguiente

#### Scenario: E2E conserva una familia no soportada

- **DADO** un plan sintético con un ítem obligatorio de otra familia
- **CUANDO** el niño carga ese ítem desde la ruta normal
- **ENTONCES** la interfaz conserva su mecánica, no muestra una multiplicación y la traza no registra un acierto del adaptador de producto

#### Scenario: La evidencia pre-PR1 no usa servicios públicos

- **DADO** que se ejecuta la suite antes de fusionar PR1
- **CUANDO** el navegador recorre los escenarios de A02
- **ENTONCES** usa el servidor local del worktree, Chromium/Puppeteer y datos sintéticos, bloquea la red externa y no solicita GitHub Pages, `https://api.pilopia.com` ni el staging LAN; `MULTIPLO_STAGING_URL` solo queda disponible para la ejecución posterior al merge

### Requirement: La QA de B02 prueba el recorrido visible de completar y ordenar

La cobertura de este Change SHALL recorrer la entrada normal de Aventura en
Chromium/Puppeteer local, con datos sintéticos y red externa bloqueada. SHALL
probar una serie ascendente o con hueco interior y una serie descendente desde
la tarjeta visible, incluyendo un caso negativo antes del positivo, foco y
avance único. SHALL soportar `MULTIPLO_STAGING_URL` para CI posterior al PR1 sin
exigir staging antes de PR1 ni sustituir las acciones del niño por llamadas a
funciones internas.

#### Scenario: La prueba negativa demuestra el fallo corregido
- **DADO** el recorrido local de Aventura y una serie con hueco o descendente
- **CUANDO** se elige una solución incorrecta o se comprueba un orden inválido
- **ENTONCES** la prueba observa feedback de error, conservación del intento y ausencia de avance

#### Scenario: La prueba positiva completa la interacción normal
- **DADO** una tarjeta de serie renderizada por el recorrido infantil
- **CUANDO** el navegador completa el hueco o reordena con controles visibles y comprueba
- **ENTONCES** observa la solución válida, foco utilizable y un único avance, sin solicitudes externas

### Requirement: Los controles de ordenar son accesibles sin arrastre

La QA SHALL comprobar los controles de mover por teclado y toque en un viewport
de 360 px y en escritorio. SHALL verificar nombre accesible, foco visible,
orden utilizable y ausencia de desbordamiento horizontal; la solución no SHALL
depender de arrastrar, color, movimiento o audio.

#### Scenario: Reordenamiento accesible en superficies soportadas
- **DADO** una serie descendente desordenada en la tarjeta
- **CUANDO** el adulto ejecuta los movimientos mediante teclado y mediante toque
- **ENTONCES** ambas entradas producen el mismo orden y ningún control esencial queda oculto o sin foco

### Requirement: La QA de B05 verifica Patrones desde la entrada normal

La cobertura SHALL recorrer la entrada normal de Aventura en Chromium/Puppeteer local con datos sintéticos y red externa bloqueada. SHALL comprobar una prueba negativa antes de la positiva para reconocer, continuar y completar, incluyendo tres alternativas de regla, longitudes 4/5/6, posición del hueco interior, foco, teclado/toque y avance único. El E2E SHALL aceptar `MULTIPLO_STAGING_URL` para CI posterior al PR1, sin exigir staging antes del PR1 ni sustituir acciones visibles por llamadas internas.

#### Scenario: La prueba negativa conserva la actividad
- **DADO** una tarjeta visible de reconocer, continuar o completar Patrones
- **CUANDO** el navegador elige una regla incorrecta, propone un distractor o coloca un término incorrecto
- **ENTONCES** observa feedback de error, no hay avance, no se revela la solución de reconocer y se conservan términos y posición del hueco

#### Scenario: La prueba positiva completa las tres variantes
- **DADO** el recorrido local iniciado desde `Jugar` o `Continuar`
- **CUANDO** el navegador realiza las acciones visibles correctas en reconocer, continuar y completar
- **ENTONCES** observa la aceptación de una sola solución, el avance único, longitudes deterministas por grado y ausencia de solicitudes a GitHub Pages, `https://api.pilopia.com` o staging LAN antes del PR1

#### Scenario: La interacción funciona con teclado y toque
- **DADO** una tarjeta B05 en viewport de 360 px y en escritorio
- **CUANDO** se activan sus controles con foco, teclado y toque
- **ENTONCES** todos los controles tienen nombre y foco utilizables, no hay desbordamiento horizontal y ambas entradas producen el mismo resultado funcional

### Requirement: QA de B06 prueba el recorrido visible y sus límites

La validación de B06 SHALL incluir una prueba contractual negativa antes de la positiva y una E2E de navegador desde `Jugar` o `Continuar`, usando Chromium/Puppeteer contra el servidor local, red externa bloqueada y acciones visibles del niño. La E2E SHALL soportar `MULTIPLO_STAGING_URL` para CI posterior a PR1 sin exigir staging LAN antes de PR1.

#### Scenario: La prueba negativa distingue incompatibilidad de éxito
- **DADO** una instancia B06 reproducible con una pareja incompatible y una compatible
- **CUANDO** la prueba revela primero el par incompatible y después el compatible
- **ENTONCES** comprueba que el primer intento no consume pares y que el segundo queda asociado antes de permitir continuar

#### Scenario: E2E local no usa funciones internas ni red pública
- **DADO** el servidor local y un navegador Chromium en viewport móvil y de escritorio
- **CUANDO** el executor entra por la ruta normal, navega con teclado o controles visibles y completa un grado
- **ENTONCES** registra el resultado, captura o clip del recorrido, ausencia de solicitudes a GitHub Pages y `https://api.pilopia.com`, y no invoca validadores o funciones internas para simular acciones

### Requirement: QA conserva regresiones de accesibilidad y alcance

La validación SHALL comprobar foco visible, controles equivalentes de teclado/toque/clic, ausencia de desbordamiento horizontal, texto equivalente ante audio no disponible, grados de 2/3/4 pares y aislamiento de la práctica respecto de dominio, estrellas, persistencia remota e infraestructura.

#### Scenario: B06 permanece utilizable en responsive
- **DADO** el grado inicial en viewport de 360 px y en escritorio
- **CUANDO** el niño navega, revela tarjetas incompatibles y compatibles y completa los dos pares
- **ENTONCES** no hay desbordamiento horizontal, el foco permanece identificable, los textos son legibles y el control de avance solo se habilita al terminar

### Requirement: La QA de B07 demuestra fallo antes del éxito

La validación SHALL incluir una prueba contractual negativa que compruebe que una opción incorrecta no habilita avance y una prueba positiva para cada plantilla B07. La E2E SHALL entrar por `Jugar` o `Continuar`, usar Chromium/Puppeteer local, datos sintéticos, red externa bloqueada y acciones visibles del niño.

#### Scenario: La regresión negativa conserva la actividad
- **DADO** una actividad B07 renderizada desde la ruta normal
- **CUANDO** el navegador selecciona una opción incorrecta e intenta continuar
- **ENTONCES** observa rechazo, conserva la actividad y no avanza; después una opción válida permite un único avance

#### Scenario: Las dos plantillas completan su recorrido
- **DADO** una instancia visible de `multiplicacion-template-2` y otra de `multiplicacion-template-3`
- **CUANDO** el navegador realiza la acción incorrecta y luego la correcta en cada tarjeta
- **ENTONCES** registra ambos resultados, verifica la orientación y captura o graba el recorrido sin llamar validadores o handlers internos

### Requirement: La evidencia respeta los límites pre-PR1 y post-PR1

La suite SHALL aceptar `MULTIPLO_STAGING_URL` para la ejecución posterior al merge, pero antes de PR1 SHALL usar solo el servidor local del worktree, bloquear red externa y no solicitar GitHub Pages, `https://api.pilopia.com` ni el staging LAN. La entrega SHALL registrar SHA, comandos, resultados, viewport y evidencia visual; la ejecución real de staging queda como `POST_PR1_E2E_PENDING` hasta el SHA fusionado.

#### Scenario: La prueba local no contacta servicios públicos
- **DADO** que no está definida `MULTIPLO_STAGING_URL`
- **CUANDO** se ejecuta la E2E de B07
- **ENTONCES** usa el servidor local, Chromium y datos sintéticos, y la traza no contiene solicitudes a servicios públicos o staging LAN

### Requirement: La QA de interacción demuestra equivalencia desde el navegador

La QA SHALL ejecutar desde la entrada normal de Aventura un caso negativo y uno
positivo de serie y agrupación usando acciones visibles del niño. SHALL
comparar arrastre con teclado y toque/clic, comprobar el mismo resultado y
registrar una captura o clip local del recorrido sin sustituir la interacción
por llamadas internas.

#### Scenario: Caso negativo y positivo de agrupación

- **DADO** un servidor local, datos sintéticos y red externa bloqueada
- **CUANDO** la prueba suelta un objeto fuera de destino, verifica que no se
  pierde y luego lo traslada a un destino válido mediante la entrada visible
- **ENTONCES** observa el rechazo sin mutación, el movimiento válido una sola
  vez, el mismo validador de los controles y conserva la captura o clip local

#### Scenario: Equivalencia de ordenar una serie

- **DADO** una serie desordenada abierta desde la ruta normal
- **CUANDO** se ordena mediante arrastre y se repite con teclado o toque/clic
- **ENTONCES** ambas rutas muestran el mismo orden final, feedback y transición
  única, incluyendo una prueba de cancelación sin cambio de estado

### Requirement: La QA verifica accesibilidad y límites del arrastre opcional

La QA SHALL comprobar en Chromium los nombres y estados visibles de los
controles alternativos, foco observable, límites de movimiento, ausencia de
overflow en 360 px y escritorio, y que las acciones esenciales siguen
operables sin arrastre. La suite SHALL aceptar `MULTIPLO_STAGING_URL` para
`e2e-staging`, sin ejecutar staging antes de PR1 ni acceder a Pages o a la API
pública.

#### Scenario: La alternativa accesible permanece disponible

- **DADO** una tarjeta de serie o agrupación en un viewport de 360 px y otro de
  escritorio
- **CUANDO** el niño navega por teclado y toque/clic sin arrastrar
- **ENTONCES** los controles tienen foco y texto observables, respetan sus
  límites, no hay desbordamiento horizontal y el resultado coincide con el
  arrastre válido

#### Scenario: Red local y staging posterior a PR1

- **DADO** que la prueba se ejecuta localmente antes de PR1 o con
  `MULTIPLO_STAGING_URL` en el workflow posterior
- **CUANDO** recorre las acciones de interacción
- **ENTONCES** usa servidor y datos sintéticos, bloquea solicitudes externas,
  no exige `http://192.168.0.194:8101` antes de PR1 y no contacta GitHub Pages
  ni `https://api.pilopia.com`
### Requirement: La regresión de entrada se prueba con interacción visible en Chromium local

La QA SHALL ejecutar en Chromium local, con datos sintéticos y red externa bloqueada, una prueba negativa que falle ante el comportamiento previo de toque perdido o `Continuar` inerte y una prueba positiva desde `Jugar gratis` y `Nueva aventura` hasta la primera actividad real. La evidencia SHALL registrar SHA o artefacto candidato, comandos, resultado, viewport y captura o traza redactada; no SHALL afirmar la causa del síntoma reportado si no se reproduce bajo las condiciones probadas.

#### Scenario: Prueba negativa detecta control disponible antes de handlers
- **DADO** un fixture local que demora 2,4 segundos la preparación de la aplicación
- **CUANDO** la prueba intenta activar la entrada durante la ventana de preparación
- **ENTONCES** la aserción rechaza un control aparentemente disponible pero sin efecto y conserva el diagnóstico de la condición observada

#### Scenario: Prueba positiva observa actividad real por ambas entradas
- **DADO** Chromium con red externa bloqueada y un viewport móvil táctil
- **CUANDO** el recorrido entra por `Jugar gratis` y luego por `Nueva aventura`, pulsando `Continuar` una sola vez en cada caso
- **ENTONCES** cada recorrido llega a la primera actividad con consigna y controles visibles, registra el clic y no presenta una transición duplicada

### Requirement: La evidencia separa audio fallido de la entrada usable

La QA SHALL repetir la prueba positiva con narración disponible y con narración demorada o fallida. SHALL verificar que el resultado de entrada y la actividad real no dependen de la finalización del audio, y SHALL marcar como pendiente cualquier validación de staging o dispositivo físico no ejecutada.

#### Scenario: Audio fallido no produce un falso bloqueo
- **DADO** una bienvenida local con reproducción rechazada o clip simulado como fallido
- **CUANDO** el niño pulsa `Continuar`
- **ENTONCES** la evidencia muestra texto equivalente y primera actividad operable, sin reintentos agresivos ni navegación externa
