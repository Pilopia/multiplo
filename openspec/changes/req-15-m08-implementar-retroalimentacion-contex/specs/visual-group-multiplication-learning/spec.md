# Spec Delta

## ADDED Requirements

### Requirement: Ofrece representaciones equivalentes sin cambiar la operación

El apoyo SHALL representar la misma pareja dirigida `a×b` como grupos, suma repetida, conteo o arreglo, manteniendo `a` grupos de `b` y pudiendo ofrecer la conmutativa únicamente como alternativa rotulada. Toda representación SHALL conservar el producto correcto y ser legible en las vistas responsive.

#### Scenario: Cambio de representación dirigido
- **GIVEN** la pregunta es `6×4` y el niño solicita «Otra forma»
- **WHEN** se muestra el apoyo
- **THEN** puede verse `6` grupos de `4`, la suma o el conteo, y una alternativa de `4` grupos de `6` rotulada como conmutativa, sin cambiar el objetivo `24`

#### Scenario: Arreglo legible
- **GIVEN** se selecciona la estrategia de arreglo en un móvil estándar
- **WHEN** se presenta la retroalimentación
- **THEN** filas/columnas están rotuladas cuando aplique, la operación conserva su orientación y no hay desbordamiento horizontal

### Requirement: No inventa objetos para distractores no catalogados

Cuando una respuesta elegida no admite una representación de grupos enteros dentro del catálogo autorizado, el sistema SHALL omitir esa representación concreta y SHALL explicar el objetivo mediante la operación o una representación válida, sin fabricar objetos ni cantidades.

#### Scenario: Opción sin representación
- **GIVEN** el distractor elegido no puede representarse con grupos enteros disponibles
- **WHEN** se prepara el feedback
- **THEN** no se dibujan grupos ficticios para el distractor, se conserva la pregunta y se muestra una explicación válida del producto objetivo
