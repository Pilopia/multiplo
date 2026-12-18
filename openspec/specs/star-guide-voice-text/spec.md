# star-guide-voice-text Specification

## Purpose
Define una guía de estrella accesible para acompañar las actividades del MVP con texto breve, voz española opcional y sonidos discretos, sin bloquear el aprendizaje cuando el navegador no soporte alguna capacidad multimedia.

## Requirements

### Requirement: Ofrece celebración breve y Continuar

La guía SHALL presentar texto visible y, cuando exista un fixture autorizado y el sonido esté activo, voz o efecto breve para un logro nuevo. SHALL ofrecer Continuar de inmediato, permitir no abrir el vestuario y no SHALL repetir felicitaciones por re-renderizado o por el mismo evento.

#### Scenario: Celebración de logro nuevo

- **DADO** un logro nuevo confirmado
- **CUANDO** se muestra la celebración
- **ENTONCES** aparece un texto breve, se intenta el recurso autorizado sin bloquear y el control Continuar permite seguir sin vestuario

#### Scenario: Repetición sin duplicado

- **DADO** el mismo logro confirmado y una celebración ya presentada
- **CUANDO** se vuelve a renderizar o se recarga
- **ENTONCES** se conserva una sola celebración lógica y no se repite una felicitación hablada ni se altera el estado educativo

### Requirement: Respeta mute, locale y accesibilidad en celebración

El control de celebración, Continuar, equipar y quitar SHALL tener nombres accesibles, foco visible y operación por teclado y toque. El texto SHALL estar disponible en `es-419`, `pt-BR` y `en-US`, y mute SHALL detener voz y efectos sin detener la navegación.

#### Scenario: Celebración con mute

- **DADO** mute activo y un logro nuevo
- **CUANDO** se presenta la celebración
- **ENTONCES** no se reproduce audio, el texto localizado permanece visible y Continuar funciona

### Requirement: La estrella presenta instrucciones en español con texto y voz opcional

La experiencia SHALL seleccionar el clip Fola preparado apropiado para la bienvenida según sea primera visita o regreso, y para introducción de tabla, Aprende, pregunta, pista, acierto, error y cierre según el evento y la operación real `a×b`, incluyendo tablas 1–10. Las frases visibles y habladas de Aprende y sus pistas SHALL concordar con la operación: `a=1` usa «Un grupo de …», `a>1` usa «[n] grupos de …», `b=1` usa «una manzana» y `b>1` usa «N manzanas». Al pulsar Jugar, SHALL mostrar inmediatamente el saludo textual y mantenerlo visible durante la bienvenida; el gesto SHALL habilitar el intento de reproducción de audio. No SHALL intentar una reproducción audible automática al cargar Inicio. No SHALL generar audio nuevo, usar TTS/IA ni describir una orientación distinta. El texto, la navegación y las imágenes equivalentes SHALL permanecer disponibles y el audio no SHALL bloquear.

#### Scenario: Narración singular alineada
- **GIVEN** se presenta Aprende con `1 × 8`
- **WHEN** se solicita o reproduce la narración Fola
- **THEN** el texto y la narración expresan «Un grupo de ocho manzanas» y no «Uno grupos de ocho manzanas»

#### Scenario: Narración singular de una manzana
- **GIVEN** se presenta Aprende con `1 × 1`
- **WHEN** se solicita o reproduce la narración Fola
- **THEN** el texto y la narración expresan «Un grupo de una manzana»

#### Scenario: Narración plural alineada
- **GIVEN** se presenta Aprende con `2 × 8` o una operación con `a>1`
- **WHEN** se solicita o reproduce la narración Fola
- **THEN** el texto y la narración expresan «Dos grupos de ocho manzanas» o la forma plural correspondiente y describen la misma operación dirigida

#### Scenario: Narración de la demostración conserva la orientación
- **GIVEN** se presenta `3 × 2` como tres grupos de dos
- **WHEN** la estrella narra la explicación
- **THEN** el clip y el texto comunican tres grupos de dos, no dos grupos de tres, con concordancia gramatical

#### Scenario: Fallback de clip ausente o discordante
- **GIVEN** falta, falla o no corresponde un clip Fola requerido
- **WHEN** se solicita la narración
- **THEN** permanece disponible el texto correcto, la imagen y la navegación, sin voz robótica ni bloqueo de la actividad

#### Scenario: Pista derivada mantiene la concordancia
- **GIVEN** una pista se genera para una operación con `a=1` o `a>1`
- **WHEN** se muestra la pista
- **THEN** usa «Un grupo de …» en singular o la forma «… grupos de …» en plural, conserva `a×b` y no produce «uno grupos»

#### Scenario: Introducción automática de tabla
- **GIVEN** el niño selecciona una tabla disponible y el sonido está habilitado
- **WHEN** termina la interacción de selección
- **THEN** se intenta automáticamente la introducción Fola correspondiente y el texto sigue visible

#### Scenario: Voz correcta para 3 por 2
- **GIVEN** la pantalla muestra `3×2`
- **WHEN** se reproduce Aprende o una pista
- **THEN** el clip y el texto comunican tres grupos de dos, no dos grupos de tres

#### Scenario: Fallback de clip ausente
- **GIVEN** falta o falla un clip requerido
- **WHEN** ocurre el evento
- **THEN** permanece el texto, la navegación y la interacción, sin voz robótica ni bloqueo

#### Scenario: Guía en español con voz habilitada
- **GIVEN** el audio está habilitado y el niño selecciona una tabla desbloqueada
- **WHEN** comienza la actividad tras ese gesto de entrada
- **THEN** se reproduce automáticamente el clip Fola de bienvenida/introducción apropiado sin segundo botón de inicio y el texto permanece visible

#### Scenario: Narración de la demostración Aprende
- **GIVEN** se presenta la operación `3 × 2` como tres grupos de dos
- **WHEN** la estrella narra la pregunta o explicación
- **THEN** el clip describe `3 × 2` y tres grupos de dos cuando corresponda, sin describir cantidades distintas y sin síntesis del navegador

#### Scenario: Instrucciones habladas y texto simultáneamente disponible
- **GIVEN** el niño avanza por Aprende, instrucciones, preguntas, alternativas, pistas, aciertos, errores y cierre
- **WHEN** ocurre cada evento de la actividad
- **THEN** la estrella ofrece el clip Fola correspondiente al evento y operación activa, mientras conserva texto e imágenes equivalentes

#### Scenario: Ausencia de voz
- **GIVEN** el clip requerido falta, está corrupto o el navegador rechaza su reproducción
- **WHEN** el jugador inicia o continúa una actividad
- **THEN** el texto legible, las imágenes, alternativas y navegación permanecen disponibles, no se bloquea el ejercicio y no aparece voz robótica

#### Scenario: No se requiere una guía bilingüe
- **GIVEN** la actividad del MVP está en español
- **WHEN** se presenta una instrucción
- **THEN** la guía se ofrece en español y no exige una traducción o locución bilingüe

#### Scenario: Bienvenida al iniciar desde la portada
- **GIVEN** el sonido está habilitado y el jugador pulsa Jugar
- **WHEN** la aplicación entra al recorrido guiado por primera vez o en una visita posterior
- **THEN** reproduce, después del gesto, el clip de bienvenida correspondiente al estado de visita y mantiene visible el saludo equivalente

#### Scenario: Aprende reproduce una narración compatible
- **GIVEN** se presenta cualquiera de las 100 operaciones del MVP en Aprende
- **WHEN** se solicita la narración Fola
- **THEN** se permite reproducir la narración que expresa el número de grupos y objetos por grupo, aunque la frase incluya el sustantivo de los objetos

#### Scenario: Bienvenida tras el gesto de Jugar
- **GIVEN** el jugador está en el Inicio simplificado
- **WHEN** pulsa Jugar
- **THEN** aparece inmediatamente el saludo textual, permanece visible durante la bienvenida y se solicita el clip de primera visita o regreso después de ese gesto

#### Scenario: No reproducir al cargar
- **GIVEN** el jugador carga Inicio sin haber pulsado Jugar
- **WHEN** termina de cargar la página
- **THEN** no se intenta una reproducción audible automática

#### Scenario: Fallback inmediato de clip ausente
- **GIVEN** el jugador inició la bienvenida y el audio está silenciado, falta o falla
- **WHEN** el sistema detecta que no puede reproducir el clip
- **THEN** la selección de niveles aparece inmediatamente y el texto y la navegación permanecen disponibles sin voz robótica ni bloqueo

#### Scenario: Introducción automática de tabla
- **GIVEN** el niño selecciona una tabla disponible y el sonido está habilitado
- **WHEN** termina la interacción de selección
- **THEN** se intenta automáticamente la introducción Fola correspondiente y el texto sigue visible

#### Scenario: Voz correcta para 3 por 2
- **GIVEN** la pantalla muestra `3×2`
- **WHEN** se reproduce Aprende o una pista
- **THEN** el clip y el texto comunican tres grupos de dos, no dos grupos de tres

#### Scenario: Fallback de clip ausente
- **GIVEN** falta o falla un clip requerido
- **WHEN** ocurre el evento
- **THEN** permanece el texto, la navegación y la interacción, sin voz robótica ni bloqueo

#### Scenario: Guía en español con voz habilitada
- **GIVEN** el audio está habilitado y el niño selecciona una tabla desbloqueada
- **WHEN** comienza la actividad tras ese gesto de entrada
- **THEN** se reproduce automáticamente el clip Fola de bienvenida/introducción apropiado sin segundo botón de inicio y el texto permanece visible

#### Scenario: Narración de la demostración Aprende
- **GIVEN** se presenta la operación `3 × 2` como tres grupos de dos
- **WHEN** la estrella narra la pregunta o explicación
- **THEN** el clip describe `3 × 2` y tres grupos de dos cuando corresponda, sin describir cantidades distintas y sin síntesis del navegador

#### Scenario: Instrucciones habladas y texto simultáneamente disponible
- **GIVEN** el niño avanza por Aprende, instrucciones, preguntas, alternativas, pistas, aciertos, errores y cierre
- **WHEN** ocurre cada evento de la actividad
- **THEN** la estrella ofrece el clip Fola correspondiente al evento y operación activa, mientras conserva texto e imágenes equivalentes

#### Scenario: Ausencia de voz
- **GIVEN** el clip requerido falta, está corrupto o el navegador rechaza su reproducción
- **WHEN** el jugador inicia o continúa una actividad
- **THEN** el texto legible, las imágenes, alternativas y navegación permanecen disponibles, no se bloquea el ejercicio y no aparece voz robótica

#### Scenario: No se requiere una guía bilingüe
- **GIVEN** la actividad del MVP está en español
- **WHEN** se presenta una instrucción
- **THEN** la guía se ofrece en español y no exige una traducción o locución bilingüe

#### Scenario: Bienvenida al iniciar desde la portada
- **GIVEN** el sonido está habilitado y el jugador pulsa Jugar
- **WHEN** la aplicación entra al recorrido guiado por primera vez o en una visita posterior
- **THEN** reproduce, después del gesto, el clip de bienvenida correspondiente al estado de visita y mantiene visible el saludo equivalente

#### Scenario: Aprende reproduce una narración compatible
- **GIVEN** se presenta cualquiera de las 100 operaciones del MVP en Aprende
- **WHEN** se solicita la narración Fola
- **THEN** se permite reproducir la narración que expresa el número de grupos y objetos por grupo, aunque la frase incluya el sustantivo de los objetos

#### Scenario: Bienvenida tras el gesto de Jugar
- **GIVEN** el jugador está en el Inicio simplificado
- **WHEN** pulsa Jugar
- **THEN** aparece inmediatamente el saludo textual, permanece visible durante la bienvenida y se solicita el clip de primera visita o regreso después de ese gesto

#### Scenario: No reproducir al cargar
- **GIVEN** el jugador carga Inicio sin haber pulsado Jugar
- **WHEN** termina de cargar la página
- **THEN** no se intenta una reproducción audible automática

#### Scenario: Fallback inmediato de clip ausente
- **GIVEN** el jugador inició la bienvenida y el audio está silenciado, falta o falla
- **WHEN** el sistema detecta que no puede reproducir el clip
- **THEN** la selección de niveles aparece inmediatamente y el texto y la navegación permanecen disponibles sin voz robótica ni bloqueo

### Requirement: La guía controla repetición, silencio y ciclo de voz sin solapamientos

La guía SHALL permitir avanzar desde la bienvenida mientras el clip está sonando, repetir la instrucción relevante, cancelar audio previo al cambiar a la selección o a una partida y respetar la preferencia persistente `multiplo_sound_enabled`; silenciar SHALL detener voz y efectos sin alterar preguntas, estrellas, niveles ni dominio. Un acierto ordinario SHALL reproducir el efecto de acierto y feedback visual/textual sin iniciar la misma felicitación hablada en cada acierto; la voz SHALL reservarse para bienvenida, explicación, pista, hito o cierre, y cualquier narración iniciada SHALL cancelarse o terminar antes de que comience otra. Si el navegador bloquea autoplay, un gesto permitido SHALL habilitar una repetición explícita de la consigna vigente sin solapamiento. Si no existe un efecto autorizado reutilizable, el resultado SHALL ser silencio controlado.

#### Scenario: Repaso de voz sin mutar progreso
- **GIVEN** existe una instrucción visible
- **WHEN** se pulsa Repetir
- **THEN** se reproduce una vez el clip relevante sin cambiar pregunta, intento, estrella o progreso

#### Scenario: Regresión de silencio
- **GIVEN** el sonido está silenciado
- **WHEN** se inicia una introducción, pista, acierto o cierre
- **THEN** no se reproduce audio y el flujo textual continúa

#### Scenario: Repetir la última instrucción
- **GIVEN** existe una instrucción o pregunta visible
- **WHEN** el jugador usa el control independiente de Repetir
- **THEN** se vuelve a reproducir el clip relevante una vez sin cambiar la pregunta, respuestas, intentos, estrellas ni progreso

#### Scenario: Aciertos ordinarios no repiten la misma voz
- **GIVEN** el niño obtiene varios aciertos ordinarios en una ronda
- **WHEN** se procesa cada acierto
- **THEN** se mantiene el feedback visual/textual y el efecto de acierto, pero no se solicita la misma felicitación hablada para cada acierto ordinario

#### Scenario: Voz reservada para contenido valioso
- **GIVEN** ocurre la bienvenida, una explicación, una pista, un hito o el cierre de la ronda
- **WHEN** la guía determina que la voz aporta contenido o valor de celebración
- **THEN** puede solicitar el clip Fola correspondiente, sin convertir los aciertos ordinarios en una narración repetitiva

#### Scenario: No solapar discursos ni efectos
- **GIVEN** se está reproduciendo una locución Fola o un efecto
- **WHEN** se presenta otra instrucción o evento sonoro
- **THEN** el audio anterior se cancela o termina antes de iniciar el nuevo, y nunca se reproducen dos locuciones ni una locución y un efecto incompatible simultáneamente

#### Scenario: No solapar discursos
- **GIVEN** se está reproduciendo una locución Fola
- **WHEN** se presenta otra instrucción
- **THEN** la locución anterior se cancela o termina antes de iniciar la nueva y nunca se reproducen dos locuciones simultáneamente

#### Scenario: Detener la voz anterior al cambiar la actividad
- **GIVEN** se está reproduciendo una instrucción hablada
- **WHEN** cambia la pantalla o la pregunta
- **THEN** se detiene la locución anterior antes de presentar la de la nueva actividad

#### Scenario: Disparar síntesis tras un gesto del usuario
- **GIVEN** el navegador puede restringir reproducción automática
- **WHEN** ocurre el gesto del usuario que inicia o continúa la actividad
- **THEN** la narración se intenta después de ese gesto y el flujo no depende de audio audible previo

#### Scenario: Modo silencioso
- **GIVEN** el jugador silencia el sonido
- **WHEN** hay una locución, un efecto o una navegación
- **THEN** voz y efectos cesan, no se reproducen nuevos sonidos, y el texto, feedback visual, preguntas, estrellas y navegación permanecen disponibles

#### Scenario: Conservar la preferencia local de silencio
- **GIVEN** el jugador silencia el sonido
- **WHEN** se recarga el mismo navegador o se inicia una nueva sesión
- **THEN** la preferencia `multiplo_sound_enabled` o estado equivalente permanece deshabilitada hasta reactivación explícita

#### Scenario: Continuar antes del final del clip
- **GIVEN** la bienvenida está reproduciendo su clip
- **WHEN** el jugador continúa hacia la selección de niveles
- **THEN** se cancela la voz anterior, la selección aparece sin esperar al final y la navegación ocurre una sola vez

#### Scenario: Pasar al terminar
- **GIVEN** el jugador inició la bienvenida y no la adelantó
- **WHEN** el clip termina
- **THEN** aparece la selección de niveles una sola vez

#### Scenario: Audio restringido por el navegador
- **GIVEN** el navegador rechaza la reproducción aun después del gesto o el sonido está silenciado
- **WHEN** se inicia la bienvenida
- **THEN** el flujo textual continúa y la selección queda disponible sin depender de audio audible

#### Scenario: No solapar ni reanudar la voz anterior
- **GIVEN** se está reproduciendo la bienvenida
- **WHEN** cambia la pantalla hacia la selección o una partida
- **THEN** la locución de bienvenida se detiene antes de presentar la nueva actividad y no se reproducen dos locuciones simultáneamente

#### Scenario: Repetir tras autoplay bloqueado
- **GIVEN** el autoplay de la consigna vigente fue rechazado y su texto equivalente permanece visible
- **WHEN** el niño realiza un gesto permitido y activa Repetir
- **THEN** se intenta una sola vez la consigna vigente, se cancela cualquier reproducción anterior y el niño puede continuar aunque el intento vuelva a fallar

#### Scenario: Mute global durante navegación
- **GIVEN** el mute global está activo
- **WHEN** el niño recarga o cambia de actividad
- **THEN** la preferencia permanece activa, no se reproducen voz ni efectos y los controles y textos siguen disponibles

### Requirement: Los controles de sonido y sus textos equivalentes son accesibles en los tres locales

Los controles de mute global y repetición SHALL tener nombre accesible, estado textual o `aria-pressed` coherente, foco visible y operación equivalente por teclado y toque. Las etiquetas, ayudas, estados de error y texto equivalente SHALL existir en `es-419`, `pt-BR` y `en-US`; ningún locale incompleto SHALL habilitarse por este Change. El texto equivalente de la consigna, pista y feedback SHALL permanecer visible aunque el audio esté silenciado, bloqueado o ausente.

#### Scenario: Controles localizados y operables
- **GIVEN** el juego invitado se muestra en cualquiera de los tres locales completos
- **WHEN** el jugador navega por teclado o toca los controles de sonido
- **THEN** identifica el control de mute y Repetir en el locale activo, puede activarlos sin ratón y percibe su estado sin depender solo del color o del audio

#### Scenario: Texto siempre visible ante fallo de audio
- **GIVEN** un fixture de audio falta, falla o es rechazado
- **WHEN** el niño intenta repetir o continuar mediante teclado o toque
- **THEN** la consigna o feedback equivalente continúa visible, el control permanece usable y la actividad no se bloquea

### Requirement: La estrella refleja estados y retroalimentación empática

La experiencia SHALL representar los estados normal, hablando, celebrando y pensando con los SVG aprobados de la mascota. Ante un error de una pregunta evaluable SHALL invitar a otro intento con lenguaje amable, SHALL conservar la actividad y SHALL poder mostrar una pista sin regaño, castigo, pérdida de progreso ni dependencia exclusiva del color. Ante un acierto SHALL comunicarlo inmediatamente con feedback textual y una celebración visual breve, SHALL permitir continuar sin esperar una animación o una locución y SHALL conservar un estado de celebración diferenciado para el cierre. Un acierto ordinario no SHALL requerir una felicitación hablada repetida.
Una interacción con objetos o grupos no evaluables SHALL poder ofrecer contexto sin seleccionar respuestas ni iniciar locuciones repetitivas por toques sucesivos.

#### Scenario: Estados visuales de la mascota
- **GIVEN** la estrella guía al niño de seis años
- **WHEN** se muestra su estado visual
- **THEN** puede mostrarse normal al esperar, hablando al narrar, celebrando al acertar o cerrar una ronda, y pensando al ofrecer una pista o reaccionar a un intento fallido

#### Scenario: Retroalimentación empática ante un error
- **GIVEN** el niño da una respuesta fallida
- **WHEN** la estrella reacciona
- **THEN** invita a intentarlo otra vez, puede ofrecer Pista, conserva la pregunta y no regaña, castiga ni descuenta progreso

#### Scenario: Acierto ordinario inmediato
- **GIVEN** el niño responde correctamente una pregunta evaluable
- **WHEN** el motor confirma el acierto ordinario
- **THEN** aparece feedback textual inmediato, la estrella asociada se anima brevemente y el niño puede usar Continuar sin esperar la animación ni una felicitación hablada

#### Scenario: Feedback de acierto tardío
- **GIVEN** el niño falló el primer intento y después selecciona la respuesta correcta
- **WHEN** el motor confirma el acierto
- **THEN** la estrella celebra y permite continuar, pero la evaluación conserva que no fue acertada al primer intento

#### Scenario: Contexto de un grupo no evaluable
- **GIVEN** se muestra una actividad visual y el niño toca un grupo que no es una alternativa
- **WHEN** ocurre el toque
- **THEN** puede escucharse una indicación contextual una vez sin seleccionar respuesta, consumir intento ni crear un bucle de narraciones

#### Scenario: Celebración breve de un acierto
- **GIVEN** el niño responde correctamente una pregunta
- **WHEN** la respuesta se confirma
- **THEN** la estrella comunica una felicitación breve mediante `celebrando.svg` y/o texto, y el niño puede continuar a la siguiente actividad sin esperar una pantalla bloqueante

#### Scenario: Cierre de ronda celebrado
- **GIVEN** se completaron las cuatro preguntas evaluables
- **WHEN** aparece el resultado de la ronda
- **THEN** la estrella usa su estado celebrando, se muestran las estrellas obtenidas y se ofrece un mensaje positivo escrito y, si procede, hablado

### Requirement: Los sonidos originales se reproducen de forma discreta y respetan el silencio

La experiencia SHALL asociar acierto, intento, celebración y clic con sus respectivos WAV versionados, SHALL tratar un error de carga o reproducción como no bloqueante y SHALL evitar superponer efectos con la voz Fola. Un acierto ordinario SHALL solicitar `acierto.wav` como efecto breve, no SHALL solicitar una felicitación hablada repetitiva y SHALL dejar disponible Continuar de inmediato. Cuando el sonido está silenciado no SHALL reproducir ninguno de esos efectos ni locuciones. El motor SHALL asociar un fallo a `intento.wav`, un acierto a `acierto.wav` y el cierre de la ronda podrá asociarse una vez a `celebracion.wav`.

#### Scenario: Sonidos originales discretos
- **GIVEN** el sonido está habilitado
- **WHEN** ocurre un acierto, un intento, una celebración o un clic
- **THEN** se reproduce, si está disponible, el efecto original discreto correspondiente sin bloquear el flujo ni mezclarlo invasivamente con la locución

#### Scenario: Acierto ordinario sin voz repetitiva
- **GIVEN** el sonido está habilitado y se confirman varios aciertos ordinarios
- **WHEN** se observan las solicitudes de audio
- **THEN** cada acierto solicita su efecto sonoro en el orden esperado y no solicita la misma felicitación hablada ordinaria en cada respuesta

#### Scenario: El silencio aplica a todos los sonidos
- **GIVEN** el jugador ha silenciado el sonido
- **WHEN** ocurre un acierto, un intento, una celebración o un clic
- **THEN** no se reproduce ningún sonido ni voz hasta habilitar el sonido nuevamente, y el texto y las imágenes siguen visibles

#### Scenario: Fallo de un efecto sonoro
- **GIVEN** un archivo de efecto falta, no carga o el navegador rechaza su reproducción
- **WHEN** ocurre el evento asociado
- **THEN** el texto, la narración Fola si está disponible y la interacción continúan sin bloqueo ni error que obligue a abandonar la actividad

### Requirement: El guion de la estrella cubre el recorrido breve del MVP

La guía SHALL disponer de textos equivalentes a un saludo, una demostración de grupos, una pregunta, un acierto, una invitación a contar otra vez y un cierre de aventura. Las frases podrán adaptarse al contexto matemático, pero SHALL conservar lenguaje breve, positivo y comprensible en español.

#### Scenario: Guion de ejemplo
- **GIVEN** la estrella guía la actividad
- **WHEN** presenta el guion de ejemplo
- **THEN** puede comunicar «¡Hola! Vamos a jugar», «Mira: tres grupos de dos», «¿Cuántos hay en total?», «¡Muy bien!», «Cuenta otra vez» y «¡Terminaste la aventura!» mediante texto y voz cuando esta esté disponible

### Requirement: La guía usa los recursos multimedia versionados del MVP

La experiencia SHALL considerar los cuatro SVG de mascota y los cuatro WAV enumerados en `docs/ASSETS.md`, cargándolos desde los recursos versionados del repositorio sin depender de un servicio multimedia externo.

#### Scenario: Recursos multimedia vinculados
- **GIVEN** se consultan los recursos multimedia vinculados
- **WHEN** se prepara la guía de la estrella
- **THEN** se consideran `normal.svg`, `hablando.svg`, `celebrando.svg`, `pensando.svg`, `acierto.wav`, `intento.wav`, `celebracion.wav`, `clic.wav` y la Guía de recursos de `ASSETS.md`

### Requirement: La voz de la partida permanece fuera de las alternativas

La guía SHALL conservar la narración inicial de la pregunta, `guide.speakInstruction()`, la repetición de consigna desde `#btn-juego-sound`, la repetición de explicación desde `#btn-aprende-sound`, las pistas y el feedback existentes. Ninguna alternativa SHALL iniciar audio individual, secuencial o automático; no SHALL requerirse WAV, TTS, Fola ni servicio de voz adicional.

#### Scenario: Repetir consigna sin seleccionar
- **GIVEN** una pregunta visible y el control `#btn-juego-sound` fuera de las alternativas
- **WHEN** el niño pulsa «Repetir consigna»
- **THEN** se repite la consigna, la pregunta y su progreso permanecen iguales y no se selecciona ninguna alternativa

#### Scenario: Explicación y pista sin respuesta contabilizada
- **GIVEN** una pregunta sin resolver
- **WHEN** el niño pulsa `#btn-aprende-sound` o solicita una pista
- **THEN** se repite la explicación o se muestra/narra la ayuda existente según corresponda, sin contabilizar una respuesta ni crear audio desde una alternativa

#### Scenario: Sonido global y fallback
- **GIVEN** existen `#btn-juego-sound`, `#btn-aprende-sound` y `#btn-sound-toggle`
- **WHEN** el sonido se silencia o la voz no está disponible
- **THEN** los tres controles se conservan, Fola y el texto siguen funcionando según el fallback existente, y las opciones siguen siendo seleccionables sin bloqueo

### Requirement: La guía de la práctica siempre tiene texto de respaldo

Cada instrucción o feedback de la práctica SHALL tener una forma textual visible equivalente. La disponibilidad de Fola SHALL ser opcional: un fallo de audio, preferencia de silencio o almacenamiento no disponible no SHALL impedir manipular, comprobar, reiniciar o abandonar la actividad.

#### Scenario: Guía textual sin clip
- **GIVEN** el clip local solicitado no puede reproducirse
- **WHEN** se muestra una instrucción de agrupación
- **THEN** aparece el texto equivalente y los controles siguen operativos

#### Scenario: Audio disponible sin bloqueo
- **GIVEN** Fola y el almacenamiento local funcionan
- **WHEN** el jugador solicita una frase de guía
- **THEN** puede escucharse el clip existente y el texto permanece disponible sin esperar el audio para continuar

### Requirement: La guía narra o repite pistas sin mutar su nivel
La guía SHALL ofrecer el texto de la pista mientras la voz Fola sea opcional. Repetir una narración SHALL reproducir el contenido visible sin incrementar el nivel, cambiar la pregunta, seleccionar una respuesta ni alterar la evaluación. Si el clip falta, falla, el audio está apagado o el almacenamiento falla, el texto y los visuales SHALL mantener la pista operativa.

#### Scenario: Repetir voz no consume otra pista
- **GIVEN** existe una pista visible para la pregunta actual
- **WHEN** el jugador pulsa Repetir
- **THEN** se vuelve a presentar la misma pista sin incrementar el nivel ni modificar intentos, estrellas o progreso

#### Scenario: Audio apagado conserva la ayuda
- **GIVEN** el sonido está apagado o la reproducción Fola no está disponible
- **WHEN** el jugador solicita una pista
- **THEN** se muestran el texto y los visuales equivalentes y el jugador puede continuar sin audio

#### Scenario: Fallo de almacenamiento no bloquea
- **GIVEN** falla el almacenamiento local al registrar el uso de una pista
- **WHEN** el jugador solicita ayuda
- **THEN** la pista se muestra mediante texto y visuales, sin requerir red, servicio externo ni abandonar la pregunta

### Requirement: La ayuda no introduce audio ni dependencias nuevas
Las pistas SHALL reutilizar los activos locales y la guía existente. El sistema SHALL evitar clips nuevos, síntesis de voz, IA en runtime, servicios externos y reproducción superpuesta; el texto de respaldo SHALL ser suficiente para completar la actividad.

#### Scenario: Clip ausente o discordante
- **GIVEN** el clip correspondiente no existe, falla o no describe la operación activa
- **WHEN** se solicita o repite una pista
- **THEN** no se reproduce una narración incorrecta y permanecen disponibles texto, grupos, controles y navegación

### Requirement: Narra el feedback contextual con fallback textual
La guía de Fola SHALL disponer de una narración breve para la retroalimentación contextual y el cambio de estrategia cuando exista un clip autorizado, y SHALL mostrar siempre un texto equivalente. La reproducción SHALL ser opcional, cancelable y no bloqueante.

#### Scenario: Voz y texto disponibles
- **GIVEN** el dispositivo permite reproducir el clip autorizado
- **WHEN** aparece el feedback del primer error o «Otra forma»
- **THEN** se conserva el texto visible y Fola puede narrar la explicación sin elogios vacíos, etiquetas de capacidad, castigos ni presión por velocidad

#### Scenario: Audio no disponible
- **GIVEN** el audio falla, está silenciado o no existe un clip específico
- **WHEN** se muestra la retroalimentación
- **THEN** el texto de respaldo conserva la explicación, los controles permanecen utilizables y no se solicita una dependencia externa ni se bloquea la ronda

### Requirement: La guía comunica pista y cambio de estrategia con texto equivalente

La guía SHALL ofrecer texto breve, positivo y comprensible en español para la pista voluntaria y para la alternativa más fácil, sin regaño, castigo ni revelación directa de la respuesta. Cuando exista un recurso de audio aprobado podrá reproducirse de forma opcional y cancelable; si falta, falla o está silenciado, el texto y la interacción SHALL permanecer disponibles. La narración no SHALL alterar el nivel, el objetivo, el contador ni la evaluación.

#### Scenario: La pista tiene texto visible y no revela la respuesta
- **DADO** que el niño usa la pista de un ejercicio obligatorio
- **CUANDO** la guía presenta la ayuda
- **ENTONCES** muestra un mensaje textual de orientación compatible con el objetivo, sin mostrar directamente la solución, y deja el ejercicio utilizable

#### Scenario: El cambio de estrategia conserva el fallback textual
- **DADO** que el niño falla después de usar la pista y la guía ofrece una representación más fácil
- **CUANDO** el audio está silenciado, ausente o falla
- **ENTONCES** aparece el texto equivalente, el niño puede elegir la alternativa y no cambian nivel, recompensa ni dominio autónomo

### Requirement: Reproduce la narración de Aventura desde el manifiesto editorial local por evento e idioma

`StarGuideCoordinator` y el flujo de Aventura SHALL resolver y reproducir las locuciones desde el manifiesto editorial local empaquetado (`assets/audio/editorial/manifest.json` y/o `assets/audio/editorial/<locale>/manifest.json`) mediante un registro explícito que asocie cada evento con su disparador UI, `audio_id` canónico, `locale` efectivo (`es-419`, `pt-BR`, `en-US`) y ruta estática relativa (`assets/audio/editorial/<locale>/<audio_id>.mp3`). La cobertura SHALL incluir la entrada a las tres fases de Aventura (`warming`, `practice`, `closing`), las instrucciones de actividades y mecánicas, la retroalimentación (acierto, reintento, pistas y comprobación) y los mensajes de retos opcionales donde el manifiesto contenga un clip aprobado. No SHALL realizar solicitudes a Google Drive ni a servicios externos, ni SHALL usar la voz histórica WAV de Fola (`assets/audio/fola/`) para narrar eventos de Aventura.

#### Scenario: Comportamiento principal

- **DADO** un artefacto estático real con el manifiesto editorial y un listado documentado de disparadores de Aventura
- **CUANDO** se recorren los eventos de entrada a las tres fases, instrucciones, retroalimentación y retos en cada uno de los tres locales (`es-419`, `pt-BR`, `en-US`)
- **ENTONCES** los `audio_id`, `locale` y rutas estáticas coinciden exactamente con el manifiesto local, se reproduce la narración MP3 aprobada en una muestra por fase y locale, y no se realizan peticiones a Google Drive ni a la voz histórica WAV

#### Scenario: Opciones numéricas sin narración automática

- **DADO** una actividad de Aventura con opciones numéricas de respuesta
- **CUANDO** se renderizan o seleccionan las opciones numéricas
- **ENTONCES** ninguna opción numérica solicita ni reproduce audio de narración asociado

### Requirement: Cancela en cambio de idioma y mantiene respaldo textual sin sustitución ante MP3 ausente

Ante un cambio de idioma, cambio de evento o cambio de vista en Aventura, el coordinador SHALL cancelar inmediatamente cualquier narración MP3 en curso antes de iniciar el siguiente evento. Cuando falte un clip en el manifiesto o en el artefacto local, o cuando falle su carga o reproducción, el sistema SHALL mantener visible el texto equivalente en el idioma activo y permitir continuar la actividad sin sustituir el idioma por otro locale, sin reproducir la voz histórica WAV y sin reintentos automáticos agresivos.

#### Scenario: Regresión o límite de alcance

- **DADO** una narración de Aventura activa y un cambio de idioma o un MP3 ausente en el locale seleccionado
- **CUANDO** cambia el idioma o se dispara el siguiente evento
- **ENTONCES** cesa inmediatamente la reproducción anterior o se muestra únicamente el texto equivalente; no hay mezcla ni sustitución de idiomas ni reproducción de voz histórica
### Requirement: La narración de bienvenida es opcional y cancelable

La narración de bienvenida SHALL usar únicamente el audio aprobado y su ID canónico cuando corresponda. Su inicio, demora, rechazo o fallo SHALL ser independiente de la disponibilidad de `Continuar`; al cambiar a la primera actividad, cualquier reproducción pendiente SHALL poder cancelarse sin bloquear el texto ni la interacción.

#### Scenario: Audio pendiente no bloquea Continuar
- **DADO** la narración de bienvenida permanece pendiente de carga
- **CUANDO** el niño pulsa `Continuar`
- **ENTONCES** la aplicación presenta la primera actividad con texto equivalente sin esperar el audio

#### Scenario: Audio rechazado deja fallback textual
- **DADO** el navegador rechaza la reproducción automática o el clip falla
- **CUANDO** se inicia la bienvenida y después se pulsa `Continuar`
- **ENTONCES** el texto localizado permanece visible, el juego continúa y no se selecciona otro audio ni locale como sustituto
