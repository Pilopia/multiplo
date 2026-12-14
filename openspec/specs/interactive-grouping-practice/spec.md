# interactive-grouping-practice Specification

## Purpose

Define una práctica manipulable, accesible y no evaluable para que el niño construya agrupaciones iguales y arreglos rectangulares, compare orientaciones y conecte cantidades reales con suma repetida y producto sin afectar su progreso.

## Requirements

### Requirement: Construye y comprueba agrupaciones iguales dentro de límites

La práctica SHALL permitir configurar objetivos `a×b` con `a` y `b` entre 1 y 10 inclusive, ajustar entre 1 y 10 grupos y entre 0 y 10 elementos por grupo mientras se construye, y calcular el total desde las cantidades reales. Una solución SHALL ser correcta únicamente cuando contiene exactamente `a` grupos, cada grupo contiene exactamente `b` elementos y la orientación declarada coincide con el objetivo.

#### Scenario: Construye tres grupos de dos
- **GIVEN** el objetivo dirigido es `3×2`
- **WHEN** el jugador forma tres grupos de dos elementos y comprueba
- **THEN** se muestran tres grupos de dos, el total seis, la suma `2+2+2=6` y la construcción se reconoce como correcta

#### Scenario: Rechaza grupos desiguales con total correcto
- **GIVEN** el objetivo dirigido es `3×2`
- **WHEN** el jugador forma tres grupos desiguales cuya suma total es seis y comprueba
- **THEN** la práctica no acepta la solución como tres grupos de dos, guía a igualar los grupos y no afirma que sea correcta

#### Scenario: Respeta límites de construcción
- **GIVEN** el jugador configura o ajusta un objetivo y su construcción
- **WHEN** intenta superar los límites permitidos
- **THEN** `a`, `b` y la cantidad de grupos permanecen entre 1 y 10, cada grupo permanece entre 0 y 10 elementos durante la construcción, y el total refleja únicamente cantidades válidas

### Requirement: Expone total, suma y orientación sin mutaciones silenciosas

La práctica SHALL mostrar siempre elementos por grupo, total y suma repetida, y SHALL etiquetar explícitamente la representación como filas o columnas. Un cambio de orientación SHALL ser una acción explícita y conservar el total sin cambiar silenciosamente el objetivo original.

#### Scenario: Cambia explícitamente de tres por dos a dos por tres
- **GIVEN** existe una construcción válida `3×2`
- **WHEN** el jugador selecciona explícitamente mostrar `2×3`
- **THEN** se conserva el total seis, se identifica que la representación cambió y se explica la conmutatividad solo como ejemplo explícito

#### Scenario: Informa un estado parcial
- **GIVEN** la construcción aún está incompleta o tiene grupos distintos
- **WHEN** se visualiza la práctica
- **THEN** se muestran cantidades reales, total real, suma repetida y la etiqueta de filas o columnas sin declarar una solución correcta

### Requirement: Ofrece controles equivalentes y exploración sin penalización

La práctica SHALL poder manipularse mediante toque, clic de ratón o teclado con selección y/o controles `+/-`; arrastrar no SHALL ser obligatorio. Comprobar, reiniciar, abandonar o volver SHALL ser operaciones sin castigo y no SHALL modificar el progreso existente.

#### Scenario: Usa controles equivalentes
- **GIVEN** un objetivo de agrupación válido
- **WHEN** el jugador modifica grupos o elementos usando toque, ratón o teclado
- **THEN** cada modalidad produce el mismo estado lógico y permite ajustar la construcción sin requerir arrastre

#### Scenario: Reinicia o abandona sin alterar progreso
- **GIVEN** el jugador está explorando una práctica
- **WHEN** comprueba, reinicia o abandona la actividad
- **THEN** no recibe penalización y las estrellas, métricas, rondas y desbloqueos existentes permanecen sin cambios

### Requirement: Mantiene la práctica opcional y aislada de la ronda evaluable

La práctica SHALL estar disponible como actividad opcional desde Mundo 1 y SHALL permanecer separada de la demostración y las cuatro preguntas evaluables. No SHALL otorgar estrellas, registrar aciertos de pregunta, alterar factores de dominio ni cambiar desbloqueos.

#### Scenario: Entra a práctica sin cambiar la ronda
- **GIVEN** el jugador está en Mundo 1 o antes de una ronda clásica
- **WHEN** abre la práctica opcional y luego vuelve
- **THEN** la ronda conserva su demostración, cuatro preguntas y estado evaluable originales, sin contadores de práctica mezclados

#### Scenario: La práctica no otorga estrellas
- **GIVEN** el jugador completa correctamente una construcción
- **WHEN** sale de la práctica y consulta su progreso
- **THEN** las estrellas permanecen entre 0 y 4 según las rondas evaluables y la práctica no desbloquea ni bloquea tablas

### Requirement: Reutiliza recursos locales y degrada la voz con texto

La práctica SHALL reutilizar la manzana SVG y el motor de guía local existente, SHALL ofrecer texto de respaldo para cada frase y SHALL seguir disponible si falla el audio o el almacenamiento local. No SHALL requerir audios nuevos ni servicios externos.

#### Scenario: Fallback de audio o almacenamiento
- **GIVEN** falla la reproducción de Fola o el almacenamiento local no está disponible
- **WHEN** se presenta o se manipula la práctica
- **THEN** permanecen los controles, cantidades, texto y navegación, y la actividad no se bloquea

### Requirement: La práctica conserva la convención visual dirigida de la demostración

La práctica SHALL reutilizar la convención `a×b = a grupos de b` y los recursos visuales aprobados por la demostración existente. Cuando presente un arreglo, SHALL indicar de forma visible si `a` representa filas o columnas y SHALL mantener la correspondencia entre grupos, suma repetida y producto.

#### Scenario: Reutiliza manzanas y orientación
- **GIVEN** se abre una práctica con `3×2`
- **WHEN** se renderiza la agrupación
- **THEN** aparecen tres grupos de dos usando `assets/objects/manzana.svg`, la suma `2+2+2=6` y una etiqueta explícita de filas o columnas

#### Scenario: Conserva la demostración clásica
- **GIVEN** el jugador vuelve desde la práctica a una ronda
- **WHEN** se muestra Aprende
- **THEN** Aprende mantiene una sola demostración no evaluable con su orientación dirigida y recursos existentes, sin incorporar el estado de exploración de la práctica

### Requirement: La tarjeta de Aventura ofrece tres variantes de agrupación

La tarjeta manipulable de Aventura SHALL ofrecer tres variantes materialmente distintas para un objetivo dirigido `a×b`: construir grupos desde cero, redistribuir un total fijo inicialmente desigual y completar un arreglo parcial. Cada variante SHALL conservar su tipo, objetivo y datos iniciales, y ninguna SHALL iniciar con la solución completa.

#### Scenario: Estado inicial de las tres variantes
- **DADO** un objetivo de tres grupos de dos y las tres variantes habilitadas
- **CUANDO** el niño abre cada tarjeta desde Aventura
- **ENTONCES** construir muestra cero elementos, redistribuir conserva seis elementos repartidos inicialmente de forma desigual y completar conserva elementos iniciales con posiciones vacías, sin mostrar una solución resuelta

#### Scenario: Las variantes no son solo cambios de texto
- **DADO** el mismo objetivo dirigido
- **CUANDO** se comparan las tres tarjetas antes de manipularlas
- **ENTONCES** cada una expone una configuración inicial y una acción principal distinta: añadir elementos, trasladar elementos del total fijo o llenar posiciones faltantes

### Requirement: Valida igualdad y permite corregir cada variante

La tarjeta SHALL aceptar una solución únicamente cuando contiene exactamente `a` grupos y cada grupo contiene exactamente `b` elementos, sin considerar suficiente que el total coincida. Un intento incorrecto SHALL conservar el estado manipulable, mostrar feedback comprensible y permitir corregirlo sin penalización.

#### Scenario: El total correcto no sustituye la igualdad
- **DADO** un objetivo de tres grupos de dos
- **CUANDO** el niño deja grupos con cantidades 1, 2 y 3 y comprueba
- **ENTONCES** la tarjeta rechaza el estado aunque el total sea seis, explica que los grupos deben ser iguales y permite modificarlo

#### Scenario: La igualdad correcta se acepta
- **DADO** el mismo objetivo y una construcción corregida a 2, 2 y 2
- **CUANDO** el niño comprueba nuevamente
- **ENTONCES** la tarjeta acepta una sola vez, muestra el total seis y permite continuar

### Requirement: Los controles manipulables son equivalentes y están separados del catálogo

La tarjeta SHALL permitir añadir/quitar o trasladar elementos mediante toque, clic y teclado, con foco y texto visibles, sin exigir arrastre. La navegación del catálogo SHALL usar controles separados de los controles de manipulación y no SHALL mover elementos ni cambiar de variante accidentalmente. Las tres variantes de sumas repetidas SHALL exponer acciones equivalentes: elegir un término o producto, añadir términos y comprobar la construcción.

#### Scenario: Corrige con teclado y toque sin arrastrar
- **DADO** una tarjeta de redistribución con grupos desiguales
- **CUANDO** el niño traslada o añade/quita elementos usando teclado o toque y comprueba
- **ENTONCES** el estado lógico es equivalente al de clic, los elementos permanecen visibles y la respuesta puede corregirse sin arrastrar

#### Scenario: Catálogo y manipulación no se confunden
- **DADO** que la tarjeta y el catálogo están visibles
- **CUANDO** el niño navega entre actividades o variantes
- **ENTONCES** la navegación cambia de tarjeta sin ejecutar una acción de arrastre, traslado, añadir o quitar en la tarjeta anterior

#### Scenario: Las acciones de sumas son accionables por teclado
- **DADO** que la tarjeta presenta las variantes completar, construir y asociar
- **CUANDO** el niño usa foco, teclado y confirmación para elegir `4`, construir `4 + 4 + 4` o asociar `12`
- **ENTONCES** cada acción actualiza y comprueba la representación correspondiente sin requerir arrastre ni una llamada de función externa

### Requirement: La agrupación manipulable permanece no evaluable

El resultado de cualquiera de las tres variantes SHALL conservar su procedencia como práctica manipulable y SHALL quedar fuera de aciertos autónomos, dominio, estrellas y desbloqueos, manteniendo el juego invitado y el fallback textual si falla el audio local.

#### Scenario: Completar una variante no altera progreso
- **DADO** un jugador invitado que completa correctamente una tarjeta de redistribución
- **CUANDO** vuelve a la aventura y consulta su progreso
- **ENTONCES** el resultado no añade aciertos evaluables, estrellas ni desbloqueos, y la aventura continúa con su estado previo

#### Scenario: Las tres variantes permanecen no evaluables
- **DADO** un jugador invitado que completa completar, construir o asociar una suma repetida
- **CUANDO** vuelve al ciclo y consulta su progreso
- **ENTONCES** ninguna variante añade dominio, estrella o desbloqueo y el estado previo permanece aislado
