# Spec Delta

## ADDED Requirements

### Requirement: El catálogo declara las dos plantillas de multiplicación de B07

El catálogo SHALL declarar `multiplicacion-template-2` para encontrar la operación que corresponde a un objetivo numérico y `multiplicacion-template-3` para relacionar grupos con una expresión. Cada plantilla SHALL conservar la orientación dirigida `a×b = a grupos de b`, factores 1–10, objetivo, solución única, feedback, pistas y alternativa accesible.

#### Scenario: Inspección de las plantillas B07
- **DADO** el catálogo local de Multiplicación
- **CUANDO** se consultan las plantillas B07
- **ENTONCES** aparecen ambas plantillas con sus objetivos, grados, solución, feedback y alternativa sin arrastre ni precisión fina

### Requirement: Los grados cambian guía y complejidad, no el objetivo

Las plantillas B07 SHALL ofrecer exploración visual, resolución con apoyo y resolución autónoma. Los grados SHALL diferenciarse por guía, cantidad/complejidad de representación y apoyos declarados, pero SHALL mantener el mismo objetivo matemático dirigido y no SHALL introducir cronómetro, velocidad o castigo.

#### Scenario: El grado conserva la equivalencia
- **DADO** un objetivo dirigido válido y sus tres grados
- **CUANDO** se generan las variantes de cada grado
- **ENTONCES** cambia la guía o complejidad observable, pero la operación o arreglo válido que se debe reconocer sigue representando el mismo objetivo
