# Spec Delta

## ADDED Requirements

### Requirement: El adaptador de producto consume actividades obligatorias fuera del primer ejercicio

El adaptador SHALL reconocer una actividad obligatoria únicamente por la plantilla y el payload de producto soportados, sin depender de que la fase sea `warming` ni de que el índice sea `0`. SHALL validar la respuesta contra el producto de los factores del payload, mantener operación y opciones estables durante los reintentos, registrar el fallo sin convertirlo en acierto y fijar el acierto antes de permitir la transición.

#### Scenario: El payload de Entrenamiento determina la respuesta

- **DADO** una actividad obligatoria de producto en Entrenamiento con factores `2` y `4`
- **CUANDO** el niño responde `7` y después `8`
- **ENTONCES** el primer intento se conserva como incorrecto, `8` se reconoce como el producto correcto y las opciones no se regeneran entre ambos intentos

#### Scenario: El payload de Cierre determina la respuesta

- **DADO** una actividad obligatoria de producto en Cierre con una operación y tres opciones deterministas
- **CUANDO** el niño selecciona la respuesta correcta
- **ENTONCES** el resultado queda acertado, las respuestas quedan bloqueadas y el adaptador permite la transición únicamente una vez

### Requirement: Los ítems de otras familias quedan fuera del adaptador de producto

El adaptador SHALL rechazar o dejar sin transformar cualquier actividad cuyo payload no identifique la plantilla de producto soportada. Para esos ítems SHALL conservarse la familia, payload y tratamiento vigente; el adaptador SHALL NOT mostrarla como multiplicación ni acreditar un acierto de producto.

#### Scenario: Ítem de otra familia no se presenta como multiplicación

- **DADO** un ítem obligatorio de la familia de agrupaciones con payload válido para esa familia
- **CUANDO** se carga en Entrenamiento
- **ENTONCES** se presenta con su tratamiento de agrupaciones, no muestra una operación de multiplicación y no recibe un acierto del adaptador de producto

#### Scenario: Payload incompleto no activa producto

- **DADO** un ítem cuyo identificador parece relacionado con producto pero carece de los campos de payload soportados
- **CUANDO** se carga en Cierre
- **ENTONCES** el adaptador no inventa factores ni opciones, conserva el tratamiento vigente y no acredita resultado
