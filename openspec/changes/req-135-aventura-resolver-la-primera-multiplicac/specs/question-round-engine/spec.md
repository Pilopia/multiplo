# Spec Delta

## ADDED Requirements

### Requirement: La plantilla inicial valida selección numérica y reintento

Para la actividad nueva `multiplicacion-template-1` de índice 0 en `warming`, el sistema SHALL validar el valor seleccionado contra el producto de sus factores, no contra el payload por sí solo. SHALL generar exactamente una respuesta correcta y dos distractores distintos, dentro de 1–100, y fijar el ejercicio durante todos los intentos. Un error SHALL conservar las opciones usables y un acierto SHALL fijar el resultado e impedir que respuestas posteriores lo modifiquen.

#### Scenario: El producto determina la respuesta
- **DADO** una actividad con primer factor 2 y segundo factor 3
- **CUANDO** se muestran sus opciones y el niño selecciona una
- **ENTONCES** `6` es la única opción correcta, los distractores son distintos y el resultado se valida por `2 × 3`, aunque el payload contenga otros campos

#### Scenario: Las opciones no se regeneran
- **DADO** un ejercicio visible con tres opciones ordenadas
- **CUANDO** el niño responde incorrectamente y vuelve a intentarlo
- **ENTONCES** la operación, las tres opciones y su orden son idénticos al ejercicio inicial

#### Scenario: Respuesta correcta bloquea nuevos intentos
- **DADO** un ejercicio ya resuelto correctamente
- **CUANDO** se activa otra opción de respuesta
- **ENTONCES** no cambia el resultado, feedback, opciones ni estado de avance del ejercicio

### Requirement: La actividad inicial es operable sin ratón

Las tres opciones y `Continuar` SHALL ser controles nativos con foco visible, activables mediante toque, Tab, Enter y Espacio. El estado de respuesta SHALL exponerse en una región anunciable y SHALL comunicar error o acierto sin depender del color. La tarjeta SHALL permanecer utilizable a 360 px sin desplazamiento horizontal.

#### Scenario: El niño resuelve con teclado
- **DADO** el primer ejercicio visible en un viewport de 360 px
- **CUANDO** navega con Tab, activa una opción mediante Enter o Espacio y activa `Continuar` con teclado
- **ENTONCES** puede resolver y avanzar sin ratón ni desplazamiento horizontal
