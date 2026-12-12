# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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
