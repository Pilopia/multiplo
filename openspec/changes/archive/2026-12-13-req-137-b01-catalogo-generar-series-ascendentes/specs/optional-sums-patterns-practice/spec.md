# Spec Delta

## MODIFIED Requirements

### Requirement: Genera conteos por intervalos válidos

El sistema SHALL generar series/conteos ascendentes, descendentes o con huecos interiores mediante plantillas diferenciadas. Cada instancia SHALL conservar en su resultado los términos completos, la solución, la posición real del único hueco y el paso entero con signo: positivo para ascendentes, negativo para descendentes y coherente con la dirección declarada. El inicio SHALL ajustarse para que todos los términos estén entre 1 y 100; no SHALL generar números negativos, pasos fuera de objetivos habilitados, datos ambiguos ni más de una solución. Las actividades de ordenar SHALL conservar su solución única y validar la secuencia por su paso firmado.

#### Scenario: Completa una serie descendente sin negativos
- **DADO** que una semilla selecciona una serie descendente válida
- **CUANDO** se genera con un hueco interior
- **ENTONCES** el paso pertenece a una tabla elegible, todos los términos son no negativos y existe un único valor correcto

#### Scenario: Ordena una serie válida
- **DADO** que una plantilla selecciona elementos desordenados
- **CUANDO** el jugador los ordena mediante controles equivalentes
- **ENTONCES** la secuencia se valida por su paso y no por color, velocidad o sonido

#### Scenario: Genera descendentes con dirección y solución consistentes
- **DADO** el template descendente y 100 semillas por cada grado
- **CUANDO** se generan instancias
- **ENTONCES** los términos completos decrecen por el paso firmado, tienen un único hueco, conservan su solución y el validador rechaza una dirección o solución incorrecta

#### Scenario: Conserva la plantilla y la posición del hueco
- **DADO** que se generan instancias de las plantillas ascendente y de hueco interior
- **CUANDO** se inspeccionan sus términos y metadatos
- **ENTONCES** la ascendente deja vacío el último término, la de hueco interior deja el vacío entre dos términos y cada una conserva la solución correspondiente

## ADDED Requirements

### Requirement: Diferencia materialmente los grados de las series

Los tres grados de las series SHALL producir dificultades distintas y observables: el grado guiado SHALL usar pasos fijos de 1–2 y ofrecer guía; el grado intermedio SHALL usar pasos de 2–5 y dejar una pista disponible; el grado avanzado SHALL usar pasos de 3–10 y comenzar sin pista. La selección de pasos SHALL respetar el signo de la dirección y el rango 1–100, sin modificar las plantillas de patrones.

#### Scenario: Cada grado aplica su dificultad autorizada
- **DADO** que se solicitan series ascendentes o descendentes en cada uno de los tres grados
- **CUANDO** se generan múltiples semillas válidas
- **ENTONCES** los pasos absolutos quedan respectivamente en 1–2, 2–5 y 3–10, y la guía, pista inicial o ausencia de pista corresponden al grado solicitado

#### Scenario: La dificultad no altera patrones
- **DADO** que el catálogo genera una actividad de la familia Patrones
- **CUANDO** se selecciona cualquiera de sus grados
- **ENTONCES** conserva la plantilla, reglas y comportamiento de patrones existentes, sin aplicar la clasificación de dificultad de las series
