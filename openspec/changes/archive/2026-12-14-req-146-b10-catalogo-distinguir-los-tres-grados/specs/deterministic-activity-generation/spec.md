# Spec Delta

## ADDED Requirements

### Requirement: Genera rangos de operandos específicos por grado

Para Agrupaciones, Sumas repetidas y Multiplicación, una generación nueva SHALL elegir el segundo factor dentro del objetivo y del grado declarado: 1–3 en exploración, 2–6 con apoyo y 4–10 en autónoma. La misma tabla y semilla por familia, versión y configuración SHALL producir el mismo grado, segundo factor, representación, ayudas y distractores; la generación SHALL conservar factores 1–10, solución única y no SHALL cambiar el objetivo para satisfacer un rango.

#### Scenario: Cada grado respeta su rango
- **DADO** la misma tabla y una semilla válida por cada familia
- **CUANDO** se generan actividades de exploración, apoyo y autónoma
- **ENTONCES** el segundo factor pertenece respectivamente a 1–3, 2–6 y 4–10, permanece dentro del objetivo y la solución es única

#### Scenario: La semilla reproduce los datos y ayudas
- **DADO** una familia, tabla, grado, semilla, versión y configuración concretos
- **CUANDO** se genera la actividad dos veces
- **ENTONCES** ambas actividades tienen el mismo segundo factor, representación, ayudas, distractores, objetivo y solución

#### Scenario: No se fuerza un rango incompatible
- **DADO** un objetivo cuyo dominio válido no permite elegir un segundo factor del rango solicitado
- **CUANDO** se intenta generar la actividad
- **ENTONCES** se rechaza o regenera determinísticamente la instancia sin cambiar el objetivo ni presentar una actividad ambigua

### Requirement: Conserva la respuesta única al distinguir los grados

La variación de grado SHALL cambiar únicamente representación, ayudas, distractores simples y operandos permitidos dentro del objetivo. Un error SHALL conservar la actividad y permitir reintentar; una pista o representación visible SHALL quedar registrada como ayuda y no SHALL transformarse en un acierto autónomo, estrella o desbloqueo.

#### Scenario: Un error no cambia el objetivo
- **DADO** una actividad visible de cualquiera de las tres familias y grados
- **CUANDO** el niño elige un distractor y vuelve a intentarlo
- **ENTONCES** se conserva el objetivo, la actividad sigue pendiente y no cambia el grado para acreditar el error como acierto

#### Scenario: Una ayuda no acredita autonomía
- **DADO** una actividad que termina correcta después de una pista voluntaria o representación incompleta
- **CUANDO** se registra el resultado
- **ENTONCES** se conserva la ayuda, el resultado no se cuenta como acierto autónomo y no modifica por sí solo estrellas, dominio o desbloqueos
