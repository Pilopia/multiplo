# Spec Delta

## MODIFIED Requirements

### Requirement: Genera patrones aritméticos con un hueco único

El sistema SHALL generar patrones aritméticos de paso constante con una solución única y valores enteros entre 1 y 100. La familia SHALL ofrecer las variantes de reconocer la regla, continuar el patrón y completar un hueco interior. Reconocer SHALL presentar el patrón completo y exactamente tres reglas distintas, con una sola correcta; continuar SHALL dejar ausente el último término; completar SHALL dejar ausente un término interior y conservar su posición real. La generación SHALL rechazar datos insuficientes, paso cero, más de un hueco o cualquier instancia ambigua.

#### Scenario: Reconoce la regla sin revelar la respuesta
- **DADO** el patrón completo `2, 4, 6, 8`
- **CUANDO** el niño elige una regla entre tres alternativas distintas
- **ENTONCES** solo `+2` se acepta y la regla correcta no se revela antes de la elección

#### Scenario: Continúa el patrón sin cambiarlo ante un distractor
- **DADO** el patrón `2, 4, 6, □`
- **CUANDO** el niño propone `8` o un distractor
- **ENTONCES** `8` se acepta, el distractor se rechaza y los términos visibles no cambian

#### Scenario: Completa el hueco interior
- **DADO** el patrón `2, □, 6, 8`
- **CUANDO** el niño propone `4`
- **ENTONCES** `4` se acepta y la tarjeta conserva el hueco en su posición interior, distinta de la variante de continuar

#### Scenario: Completa el término siguiente
- **DADO** que se presenta el patrón `5, 10, 15, __`
- **CUANDO** el jugador elige `20`
- **ENTONCES** la actividad reconoce la respuesta y explica que cada término aumenta cinco

#### Scenario: Completa un hueco interno
- **DADO** que una semilla selecciona un hueco interno de un patrón regular
- **CUANDO** el patrón tiene al menos dos intervalos iguales que permiten deducir el paso
- **ENTONCES** se muestra un único término faltante entre 1 y 100 y la respuesta queda determinada sin ambigüedad

### Requirement: Mantiene límites y alternativas únicas con semilla inyectable

El generador SHALL aceptar una semilla local inyectable y producir resultados reproducibles. En la variante de reconocer la regla SHALL haber exactamente tres alternativas distintas y exactamente una respuesta correcta. En continuar y completar SHALL haber exactamente un término ausente y una solución única. Los términos, pasos, respuestas y alternativas numéricas SHALL ser enteros entre 1 y 100 cuando correspondan.

#### Scenario: Reproduce las tres variantes con semilla fija
- **DADO** que se solicita la misma variante con la misma semilla y configuración
- **CUANDO** se genera dos veces
- **ENTONCES** el tipo, términos, posición del hueco, solución y orden de alternativas son idénticos

#### Scenario: Reproduce una actividad con semilla fija
- **DADO** que se solicita una práctica con la misma semilla y configuración
- **CUANDO** se genera dos veces
- **ENTONCES** el tipo, los términos, el hueco si aplica, la solución y el orden de alternativas si existen son idénticos

#### Scenario: Valida catálogo y huecos
- **DADO** que se prueban múltiples semillas, huecos iniciales cuando sean válidos, huecos internos y finales, pasos uno y diez y valores próximos a cien
- **CUANDO** se inspeccionan las actividades generadas
- **ENTONCES** las plantillas de opción cumplen rango, una respuesta correcta y tres opciones distintas; las plantillas de hueco cumplen un único hueco; las demás mecánicas tienen solución única, feedback textual y regeneración determinista ante una semilla inválida

#### Scenario: Rechaza una instancia ambigua
- **DADO** una semilla o payload que produciría más de un hueco, un paso no constante o más de una regla válida
- **CUANDO** se valida la actividad
- **ENTONCES** se rechaza o regenera de forma determinista y no se presenta al niño

### Requirement: Diferencia materialmente los grados de las series

Los tres grados de las series SHALL producir dificultades distintas y observables: el grado guiado SHALL usar pasos fijos de 1–2 y ofrecer guía; el grado intermedio SHALL usar pasos de 2–5 y dejar una pista disponible; el grado avanzado SHALL usar pasos de 3–10 y comenzar sin pista. La selección de pasos SHALL respetar el signo de la dirección y el rango 1–100, sin modificar las plantillas de patrones. Para Patrones, el parámetro de dificultad queda sustituido por la longitud definida en el requisito B05 de este delta.

#### Scenario: Cada grado aplica su dificultad autorizada
- **DADO** que se solicitan series ascendentes o descendentes en cada uno de los tres grados
- **CUANDO** se generan múltiples semillas válidas
- **ENTONCES** los pasos absolutos quedan respectivamente en 1–2, 2–5 y 3–10, y la guía, pista inicial o ausencia de pista corresponden al grado solicitado

<!-- [REMOVED] by B05: this historical scenario is retained verbatim below so the delta is auditable; its old expectation is superseded by the length-only rule. -->

#### Scenario: La dificultad no altera patrones
- **DADO** que el catálogo genera una actividad de la familia Patrones
- **CUANDO** se selecciona cualquiera de sus grados
- **ENTONCES** conserva la plantilla, reglas y comportamiento de patrones existentes, sin aplicar la clasificación de dificultad de las series

## ADDED Requirements

### Requirement: La longitud es el único parámetro de dificultad de Patrones

Las tres variantes SHALL usar exactamente 4 términos en exploración visual, 5 términos en resolución con apoyo y 6 términos en resolución autónoma. El grado SHALL NOT cambiar pistas, ayudas, alternativas ni el paso; esos apoyos pertenecen a cambios posteriores. Cada instancia SHALL conservar paso constante, valores entre 1 y 100 y una única solución.

#### Scenario: Genera longitudes reproducibles por grado
- **DADO** semillas fijas para reconocer, continuar y completar
- **CUANDO** se generan las variantes en exploración visual, resolución con apoyo y autónoma
- **ENTONCES** las longitudes son exactamente 4, 5 y 6 términos respectivamente, los valores están entre 1 y 100 y cada instancia tiene una única solución

#### Scenario: No altera el generador de series
- **DADO** una actividad de la familia Series/conteo generada por el contrato de #137
- **CUANDO** se solicita una actividad de Patrones en cualquier grado
- **ENTONCES** la generación de Series/conteo permanece sin cambios y solo Patrones aplica la longitud definida por este Change

### Requirement: Valida la acción visible de cada variante de Patrones

La tarjeta SHALL validar la selección o propuesta realizada por el niño desde sus controles visibles. No SHALL aceptar una respuesta preparada únicamente en el payload. Un error SHALL conservar la variante, los términos y la posición del hueco, mostrar feedback textual y no avanzar ni penalizar.

#### Scenario: Rechaza una regla o término incorrecto antes del acierto
- **DADO** una tarjeta de reconocer, continuar o completar con una respuesta incorrecta disponible
- **CUANDO** el niño elige o propone ese distractor
- **ENTONCES** se rechaza con feedback, la tarjeta conserva su estado y el niño puede corregirla sin castigo

#### Scenario: Acepta solo la acción correcta
- **DADO** una tarjeta con la regla o término correcto visible entre sus controles
- **CUANDO** el niño realiza esa acción
- **ENTONCES** se marca el acierto y se habilita un único avance sin convertir la actividad en evidencia de dominio
