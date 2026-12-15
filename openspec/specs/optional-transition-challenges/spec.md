# optional-transition-challenges Specification

## Purpose

Define una práctica opcional y reproducible que ayude a conectar el nivel actual con el siguiente objetivo, manteniendo separadas la exploración, la evidencia de dominio y las reglas de progresión de Múltiplo.

## Requirements

### Requirement: Ofrece un reto de transición voluntario y limitado

El sistema SHALL poder ofrecer, al jugador próximo a avanzar o al cerrar una sesión, un reto opcional compuesto por agrupación, conteo por intervalos, patrón y cálculo de operaciones ya disponibles. SHALL limitar cada actividad a conceptos, tablas y objetivos habilitados en el catálogo vigente, variar el plan sin repetición mecánica innecesaria y permitir omitir, abandonar o reintentar sin sanción ni bloqueo.

#### Scenario: Oferta y omisión sin requisito
- **DADO** que el jugador está próximo a avanzar o acaba de cerrar una sesión
- **CUANDO** se muestra la opción de reto y el jugador la omite
- **ENTONCES** continúa el flujo normal, se conserva el progreso anterior y no se exige completar el reto para jugar o avanzar

#### Scenario: Composición con conceptos disponibles
- **DADO** que el jugador elige un reto de transición con una tabla habilitada
- **CUANDO** se genera su secuencia de actividades
- **ENTONCES** la secuencia puede combinar agrupación, conteo por intervalos, patrón y cálculo de operaciones disponibles, sin tablas futuras, servicios externos ni duplicación mecánica innecesaria

#### Scenario: Error repetido o abandono
- **DADO** que el jugador comete errores repetidos, solicita ayuda o abandona el reto
- **CUANDO** sale del reto o vuelve al nivel anterior
- **ENTONCES** el juego continúa sin castigo, no se convierte el reto en requisito y el progreso previo permanece intacto

### Requirement: Mantiene un plan determinista y recuperable

Cada reto SHALL conservar una semilla no vacía, versión del generador, objetivo habilitado, actividades y estado de avance suficientes para reproducirse localmente. La misma entrada SHALL producir el mismo plan y una recarga, salida o recuperación SHALL reanudar el reto o permitir descartarlo sin alterar la identidad del plan. Un fallo de almacenamiento SHALL degradar a sesión segura sin bloquear el juego.

#### Scenario: Misma entrada, mismo reto
- **DADO** que existen la misma semilla, versión, configuración, historial de entrada y objetivo
- **CUANDO** se genera el plan dos veces
- **ENTONCES** actividades, opciones, orden y representación son idénticos y no dependen del reloj ni de una aleatoriedad global

#### Scenario: Reanudar después de recarga
- **DADO** que el jugador ha respondido, pedido ayuda o avanzado parcialmente en un reto
- **CUANDO** recarga o retoma la sesión local
- **ENTONCES** se conserva el punto reproducible del reto sin sanción y se puede continuar, reiniciar o salir sin alterar la ronda anterior

#### Scenario: Almacenamiento no disponible
- **DADO** que el almacenamiento local falla, está bloqueado o contiene datos inválidos
- **CUANDO** se inicia o se retoma un reto
- **ENTONCES** se usa el estado de sesión disponible, permanecen controles y texto y el juego no realiza llamadas remotas ni se bloquea

### Requirement: Demuestra el siguiente objetivo sin otorgar dominio

Cuando exista un siguiente objetivo demostrable, el sistema SHALL presentar una demostración guiada y contextual, coherente con la orientación `a×b` y la representación de grupos, pero SHALL mantenerlo como objetivo no dominado. Completar el reto o su demostración SHALL no desbloquear el objetivo.

#### Scenario: Demostración contextual
- **DADO** que el reto elegido tiene un siguiente objetivo demostrable
- **CUANDO** el jugador solicita o alcanza la demostración
- **ENTONCES** ve una explicación guiada de ese objetivo con representación matemática y texto contextual, sin registrarlo como dominado

#### Scenario: Sin siguiente objetivo
- **DADO** que el jugador está en la tabla 10 o no existe un objetivo posterior demostrable
- **CUANDO** se muestra la opción de transición
- **ENTONCES** no aparece tabla 11 y solo se muestra el reto o demostración disponible del catálogo vigente, si la hubiera

### Requirement: Aísla reto, estrellas, rondas y dominio

La evidencia del reto SHALL mantenerse separada de la evidencia de dominio. Responder, reintentar, pedir ayuda, completar u omitir el reto SHALL no cambiar estrellas de 0–4, conteos de ronda, primer intento, repaso, factores `b`, umbrales de tabla 1 (`>=3/4`), umbrales de tablas 2–10 (dos de las últimas tres rondas calificadas y siete factores `b` distintos inicialmente correctos) ni desbloqueos ya abiertos; ningún desbloqueo SHALL retroceder.

#### Scenario: Reto correcto con dominio insuficiente
- **DADO** que el jugador completa correctamente un reto pero no cumple el dominio vigente del nivel actual
- **CUANDO** se cierra el reto y se evalúa la progresión
- **ENTONCES** el siguiente nivel permanece bloqueado y el reto no sustituye ninguna condición de dominio

#### Scenario: Resultado separado de una ronda
- **DADO** que existe una ronda con un reto opcional asociado
- **CUANDO** se registra el resultado del reto
- **ENTONCES** las estrellas y los conteos de la ronda permanecen iguales, la evidencia queda separada y las reglas actuales de dominio siguen siendo las únicas aplicables

#### Scenario: Desbloqueo no regresivo
- **DADO** que un nivel ya está desbloqueado
- **CUANDO** se omite, abandona o falla el reto opcional
- **ENTONCES** el nivel continúa desbloqueado y el progreso existente no se reinicia ni retrocede

### Requirement: Conserva la experiencia accesible y no bloqueante

El reto SHALL conservar controles de toque, clic y teclado, texto visible, voz Fola cuando esté disponible y el fallback textual existente. Fallos de audio, almacenamiento o ayuda SHALL dejar operables el reto, la navegación y el modo invitado, sin añadir dependencias pesadas, backend propio, IA en runtime, audio nuevo ni restricciones temporales obligatorias.

#### Scenario: Fallback de Fola
- **DADO** que falta, falla o está silenciado un clip Fola durante el reto o la demostración
- **CUANDO** se presenta una instrucción, pista o resultado
- **ENTONCES** el texto y los controles permanecen disponibles, no se usa síntesis del navegador y el flujo no se bloquea

#### Scenario: Controles equivalentes
- **DADO** que el reto está visible en un teléfono, tablet o computador
- **CUANDO** el jugador usa toque, clic o teclado para responder, pedir ayuda, reintentar, omitir o salir
- **ENTONCES** obtiene la misma transición lógica, con foco y etiquetas accesibles y sin depender de arrastre obligatorio

#### Scenario: Sin nuevas restricciones
- **DADO** que el juego invitado gratuito incorpora el reto
- **CUANDO** el jugador juega normalmente
- **ENTONCES** no se crean mundos nuevos, no se imponen temporizadores, no se bloquea el juego por omitir el reto y no se altera ninguna regla fuera de este Change

### Requirement: El reto opcional se ofrece dentro del contexto de Aventura

Cuando el plan determinista incluya un reto opcional, la interfaz SHALL presentarlo como la siguiente actividad contextual del recorrido, con texto visible y controles para completar, reintentar, pedir ayuda u omitir. SHALL conservar semilla, objetivo y estado del plan al omitir o abandonar, y SHALL mantener el reto fuera de dominio, estrellas, puntaje, desbloqueos y progreso obligatorio.

#### Scenario: El reto aparece sin abrir un modo independiente

- **DADO** un plan determinista que contiene un reto opcional
- **CUANDO** el niño avanza desde Inicio hasta el punto planificado
- **ENTONCES** ve el reto dentro de Aventura, sin menú infantil de modos ni navegación al catálogo anterior

#### Scenario: Abandonar u omitir retorna al mismo recorrido

- **DADO** un reto opcional activo dentro de Aventura
- **CUANDO** el niño lo omite o lo abandona
- **ENTONCES** el plan conserva su identidad y progreso confirmado, la actividad no agrega evidencia de acierto ni penalidad y el niño retorna al contexto previsto para continuar
