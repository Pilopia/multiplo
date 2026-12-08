# optional-sums-patterns-practice Specification

## Purpose

Define optional, local minigames for Mundo 1 that let children practice repeated sums, interval counting, and regular arithmetic patterns with unique answers, clear explanations, and no effect on the evaluable round or progression.

## Requirements

### Requirement: Ofrece únicamente los tres minijuegos autorizados

La aplicación SHALL ofrecer desde Mundo 1 una práctica opcional con actividades de completar suma repetida, completar conteo por intervalos o identificar el siguiente término o el término faltante de un patrón aritmético regular. La actividad SHALL permanecer separada de la demostración y de las cuatro preguntas evaluables, y no SHALL habilitar mundos ni actividades futuras.

#### Scenario: Catálogo de minijuegos de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1
- **CUANDO** se presenta el catálogo de actividades
- **ENTONCES** aparecen únicamente suma repetida, conteo por intervalos y patrón aritmético, con sus objetivos y dificultad, sin una quinta pregunta evaluable

#### Scenario: La práctica no sustituye la ronda
- **DADO** que el jugador está antes de iniciar o ha pausado una ronda clásica
- **CUANDO** entra y sale de un minijuego opcional
- **ENTONCES** vuelve a una vista aprobada y la demostración, las cuatro preguntas y el estado de la ronda permanecen separados

### Requirement: Genera sumas repetidas con un hueco único

El sistema SHALL generar una suma de grupos iguales con exactamente un sumando faltante y una solución única. SHALL conservar la relación entre grupos, suma repetida y producto, y SHALL rechazar datos insuficientes o más de un hueco.

#### Scenario: Completa una suma repetida
- **DADO** que la actividad muestra `4+4+__=12`
- **CUANDO** el jugador elige `4`
- **ENTONCES** la actividad reconoce la respuesta, explica que son tres grupos de cuatro y conserva el total doce

#### Scenario: Rechaza una suma ambigua
- **DADO** que una plantilla produciría dos sumandos faltantes o no tendría suficientes grupos conocidos
- **CUANDO** se intenta generar la actividad
- **ENTONCES** esa plantilla no se presenta y se regenera otra actividad válida

### Requirement: Genera conteos por intervalos válidos

El sistema SHALL generar un conteo por intervalos con paso entero entre 1 y 10, al menos dos términos conocidos, exactamente un hueco interno o final y una solución única. Todos los términos visibles, la respuesta y las alternativas SHALL estar entre 1 y 100.

#### Scenario: Completa un conteo final
- **DADO** que se presenta `10, 15, 20, __` con paso cinco
- **CUANDO** el jugador elige `25`
- **ENTONCES** la respuesta es correcta y la explicación identifica el incremento de cinco

#### Scenario: Prueba pasos extremos
- **DADO** que el generador recibe semillas que pueden producir pasos uno o diez
- **CUANDO** genera conteos válidos
- **ENTONCES** acepta ambos pasos cuando todos los términos caben entre 1 y 100 y descarta los que no tengan dos términos conocidos o una única solución

### Requirement: Genera patrones aritméticos con un hueco único

El sistema SHALL generar un patrón aritmético de paso positivo visible o deducible a partir de al menos dos intervalos iguales, con exactamente un hueco interno o final y una solución única. SHALL evitar patrones con datos insuficientes, paso cero, paso negativo o más de un término faltante.

#### Scenario: Completa el término siguiente
- **DADO** que se presenta el patrón `5, 10, 15, __`
- **CUANDO** el jugador elige `20`
- **ENTONCES** la actividad reconoce la respuesta y explica que cada término aumenta cinco

#### Scenario: Completa un hueco interno
- **DADO** que una semilla selecciona un hueco interno de un patrón regular
- **CUANDO** el patrón tiene al menos dos intervalos iguales que permiten deducir el paso
- **ENTONCES** se muestra un único término faltante entre 1 y 100 y la respuesta queda determinada sin ambigüedad

### Requirement: Mantiene límites y alternativas únicas con semilla inyectable

El generador SHALL aceptar una semilla local inyectable y producir resultados reproducibles. Todos los términos, respuestas y alternativas SHALL ser enteros entre 1 y 100; SHALL haber exactamente tres alternativas distintas y exactamente una respuesta correcta. Si una semilla no permite distractores válidos, el sistema SHALL regenerar determinísticamente con una variante válida y no SHALL presentar una actividad ambigua.

#### Scenario: Reproduce una actividad con semilla fija
- **DADO** que se solicita una práctica con la misma semilla y configuración
- **CUANDO** se genera dos veces
- **ENTONCES** el tipo, los términos, el hueco, la respuesta y el orden de alternativas son idénticos

#### Scenario: Valida catálogo y huecos
- **DADO** que se prueban múltiples semillas, huecos iniciales cuando sean válidos, huecos internos y finales, pasos uno y diez y valores próximos a cien
- **CUANDO** se inspeccionan las actividades generadas
- **ENTONCES** cada actividad cumple rango, suficiencia, unicidad y tres opciones distintas; las semillas inválidas se regeneran sin producir una opción ambigua

### Requirement: Muestra objetivo, dificultad y explicación sin presión

Cada actividad SHALL mostrar un objetivo comprensible, una dificultad configurable y una explicación visual o textual de la relación matemática. La actividad no SHALL usar cronómetro, penalizar por tiempo ni adaptar automáticamente la dificultad; la adaptación queda fuera de este cambio.

#### Scenario: Presenta una actividad guiada
- **DADO** que el jugador abre cualquier minijuego
- **CUANDO** se renderiza la actividad
- **ENTONCES** ve qué debe descubrir, la dificultad seleccionada y una explicación equivalente a grupos, incremento o patrón

#### Scenario: No hay castigo ni adaptación
- **DADO** que el jugador tarda o responde incorrectamente
- **CUANDO** permanece en la práctica
- **ENTONCES** no pierde progreso, no recibe sanción temporal y la dificultad no cambia automáticamente

### Requirement: Aísla reintentos y evidencia del progreso evaluable

La práctica SHALL permitir reintentar o salir después de una respuesta incorrecta sin perder la ronda ni el progreso. SHALL conservar el primer intento como evidencia local separada, no SHALL otorgar estrellas de ronda, registrar aciertos evaluables, modificar factores de dominio ni cambiar desbloqueos.

#### Scenario: Reintenta sin sanción
- **DADO** que el jugador responde incorrectamente una opción
- **CUANDO** elige reintentar y después responde correctamente
- **ENTONCES** puede continuar, la ronda y el progreso no cambian, y la evidencia conserva el primer intento incorrecto separado de la respuesta posterior

#### Scenario: Sale sin alterar desbloqueos
- **DADO** que el jugador abandona una práctica incompleta o completa
- **CUANDO** vuelve a Mundo 1 y consulta su progreso
- **ENTONCES** las estrellas, los factores de dominio y los desbloqueos son exactamente los que producían las rondas clásicas, y la práctica no añade estrellas ni desbloqueos

### Requirement: Conserva recursos, accesibilidad y degradación local

La práctica SHALL reutilizar los SVG y el motor de guía existentes, SHALL ofrecer texto visible equivalente a cada instrucción y explicación, y SHALL funcionar con toque, clic y teclado. Un fallo de Fola, efectos de audio o almacenamiento local no SHALL bloquear la actividad ni el juego invitado, y no SHALL requerir servicios externos, audio nuevo o backend.

#### Scenario: Fallback sin audio ni almacenamiento
- **DADO** que Fola no puede reproducirse y el almacenamiento local está bloqueado
- **CUANDO** el jugador abre, manipula, reintenta o abandona un minijuego
- **ENTONCES** los textos, alternativas, explicación y navegación siguen disponibles y la ronda clásica no se bloquea

#### Scenario: Responsive y controles equivalentes
- **DADO** que el minijuego se abre en móvil, tablet o computador
- **CUANDO** el jugador navega por teclado o usa toque/clic en las tres opciones
- **ENTONCES** los controles conservan foco visible, área táctil y legibilidad sin desbordamiento horizontal

### Requirement: Mantiene intacta la ronda clásica

La incorporación de minijuegos SHALL conservar la ronda clásica con una demostración y exactamente cuatro preguntas evaluables, tres alternativas por pregunta, evaluación de primer intento, reglas de estrellas y desbloqueos existentes. Los generadores de minijuegos no SHALL sustituir ni cambiar las alternativas de la ronda clásica.

#### Scenario: Regresión de ronda con semilla fija
- **DADO** que existe una ronda clásica con un hueco y tres opciones generada con semilla fija
- **CUANDO** se evalúan sus opciones después de usar un minijuego
- **ENTONCES** solo una opción satisface los términos, la ronda conserva sus respuestas y su resultado, y el minijuego no modifica la evaluación

#### Scenario: Conserva las reglas de progresión
- **DADO** que el jugador completa una ronda clásica con sus cuatro preguntas evaluables
- **CUANDO** se calcula el resultado
- **ENTONCES** se mantienen tabla 1 con al menos 3/4, tablas 2–10 con dos de las últimas tres rondas calificadas, siete factores `b` distintos inicialmente correctos, repaso excluido, estrellas de 0 a 4, desbloqueos no regresivos y ninguna tabla 11
