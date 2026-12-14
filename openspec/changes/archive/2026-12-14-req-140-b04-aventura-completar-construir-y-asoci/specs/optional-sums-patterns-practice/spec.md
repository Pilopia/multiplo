# Spec Delta

## ADDED Requirements

### Requirement: Construye una suma repetida con el número de términos dirigido

La variante de construcción SHALL permitir que el niño forme una suma repetida desde una representación inicial incompleta. SHALL aceptar únicamente cuando la cantidad de términos, cada sumando, los grupos dirigidos y el total sean coherentes; no SHALL considerar suficiente un total correcto ni un payload que describa una construcción no realizada.

#### Scenario: Construye tres términos iguales
- **DADO** que el objetivo es tres grupos de cuatro y la tarjeta comienza sin una suma resuelta
- **CUANDO** el niño construye `4 + 4 + 4` y comprueba
- **ENTONCES** la tarjeta muestra tres grupos de cuatro, conserva el total doce y acepta la construcción

#### Scenario: Rechaza una construcción alternativa
- **DADO** que el objetivo es tres grupos de cuatro
- **CUANDO** el niño construye `4 + 4` o `3 + 3 + 6` y comprueba
- **ENTONCES** la tarjeta rechaza la respuesta aunque el total sea seis o doce, explica la representación esperada y permite corregirla

### Requirement: Asocia una suma repetida con su producto

La variante de asociación SHALL presentar una suma repetida construida y opciones de producto. SHALL aceptar solo el producto que corresponde a los términos y grupos mostrados, validando la elección realizada por el niño y no un valor preparado en el payload.

#### Scenario: Asocia tres grupos de cuatro con doce
- **DADO** que la tarjeta muestra `4 + 4 + 4` y las opciones de producto incluyen `12`
- **CUANDO** el niño elige `12`
- **ENTONCES** la asociación se acepta y se explica la correspondencia entre suma repetida y producto

#### Scenario: Rechaza un producto incorrecto
- **DADO** que la tarjeta muestra `4 + 4 + 4` y también ofrece `8`
- **CUANDO** el niño elige `8`
- **ENTONCES** la asociación se rechaza, la tarjeta conserva la suma y permite elegir el producto correcto

### Requirement: Aventura distingue las tres variantes de sumas repetidas

La tarjeta de Aventura SHALL presentar las variantes completar, construir y asociar como mecánicas materialmente distintas. Cada variante SHALL conservar su representación específica, su respuesta esperada y un feedback que indique por qué una alternativa es incorrecta, sin convertir la actividad en una pregunta genérica reutilizada.

#### Scenario: Se muestran las variantes diferenciadas
- **DADO** un ciclo de Aventura que selecciona sumas repetidas
- **CUANDO** el niño entra desde la ruta normal
- **ENTONCES** puede reconocer si debe completar un término, construir varios términos o asociar la suma con su producto

#### Scenario: El feedback identifica la representación
- **DADO** que el niño responde incorrectamente en cualquiera de las tres variantes
- **CUANDO** la tarjeta comprueba la acción
- **ENTONCES** rechaza la alternativa, conserva la representación específica y ofrece una indicación textual accionable sin castigo

## MODIFIED Requirements

### Requirement: Genera sumas repetidas con un hueco único

El sistema SHALL generar una suma de grupos iguales con exactamente un sumando faltante y una solución única. SHALL conservar la relación entre grupos, suma repetida y producto, y SHALL rechazar datos insuficientes o más de un hueco. La variante de completar SHALL validar el valor elegido por el jugador contra el sumando faltante y no SHALL aceptar un valor leído de un payload como sustituto de la acción del jugador.

#### Scenario: Completa una suma repetida
- **DADO** que la actividad muestra `4+4+__=12`
- **CUANDO** el jugador elige `4`
- **ENTONCES** la actividad reconoce la respuesta, explica que son tres grupos de cuatro y conserva el total doce

#### Scenario: Rechaza una suma ambigua
- **DADO** que una plantilla produciría dos sumandos faltantes o no tendría suficientes grupos conocidos
- **CUANDO** se intenta generar la actividad
- **ENTONCES** esa plantilla no se presenta y se regenera otra actividad válida

#### Scenario: La respuesta de completar proviene de la acción del niño
- **DADO** que se muestra `4 + □ + 4` para tres grupos de cuatro y existen las opciones `3` y `4`
- **CUANDO** el niño elige `3`
- **ENTONCES** la suma se rechaza y permanece pendiente; cuando el niño elige `4`, solo esa acción completa la suma

### Requirement: Conserva recursos, accesibilidad y degradación local

La práctica SHALL reutilizar los SVG y el motor de guía existentes, SHALL ofrecer texto visible equivalente a cada instrucción y explicación, y SHALL funcionar con toque, clic y teclado. Un fallo de Fola, efectos de audio o almacenamiento local no SHALL bloquear la actividad ni el juego invitado, y no SHALL requerir servicios externos, audio nuevo o backend.

#### Scenario: Fallback sin audio ni almacenamiento
- **DADO** que Fola no puede reproducirse y el almacenamiento local está bloqueado
- **CUANDO** el jugador abre, manipula, reintenta o abandona un minijuego
- **ENTONCES** los textos, alternativas, explicación y navegación siguen disponibles y la ronda clásica no se bloquea

#### Scenario: Responsive y controles equivalentes
- **DADO** que el minijuego se abre en móvil, tablet o computador
- **CUANDO** el jugador navega por teclado o usa toque/clic en las opciones
- **ENTONCES** los controles conservan foco visible, área táctil y legibilidad sin desbordamiento horizontal
