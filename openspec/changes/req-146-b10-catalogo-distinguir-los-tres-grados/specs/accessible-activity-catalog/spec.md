# Spec Delta

## MODIFIED Requirements

### Requirement: Los grados cambian guía y complejidad, no el objetivo

Las plantillas B07 SHALL ofrecer exploración visual, resolución con apoyo y resolución autónoma. Para Agrupaciones, Sumas repetidas y Multiplicación, los grados SHALL diferenciarse de forma observable en la representación inicial, la guía y los apoyos: exploración SHALL mostrar la representación completa o visible y dos distractores simples; apoyo SHALL mostrar una representación incompleta y/o una pista voluntaria; autónoma SHALL iniciar sin representación ni pista visible. Los grados SHALL mantener el mismo objetivo matemático dirigido, la semántica `a×b = a grupos de b`, una solución única y no SHALL introducir cronómetro, velocidad o castigo.

#### Scenario: El grado conserva la equivalencia
- **DADO** un objetivo dirigido válido y sus tres grados
- **CUANDO** se generan las variantes de cada grado
- **ENTONCES** cambia la guía o complejidad observable, pero la operación o arreglo válido que se debe reconocer sigue representando el mismo objetivo

#### Scenario: Las tres familias muestran apoyos distintos
- **DADO** el mismo objetivo y una semilla por familia para Agrupaciones, Sumas repetidas y Multiplicación
- **CUANDO** se comparan exploración, apoyo y autónoma
- **ENTONCES** exploración muestra la representación visible con dos distractores simples, apoyo muestra una representación incompleta o una pista que el niño puede pedir, y autónoma no muestra representación inicial ni pista visible

#### Scenario: La ayuda no resuelve ni penaliza
- **DADO** un niño que comete un error en cualquiera de los tres grados
- **CUANDO** reintenta o solicita la pista voluntaria
- **ENTONCES** se conserva el objetivo, la solución sigue siendo única, la ayuda por sí sola no acredita el acierto y no se aplica penalización
