# contextual-feedback-strategy Specification

## Purpose

Define una retroalimentación matemática breve y contextual que ayude a perseverar, permita cambiar de estrategia tras dificultad reiterada y mantenga la práctica separada de la evaluación de la ronda.

## Requirements

### Requirement: Explica el primer error con una comparación representable
La retroalimentación del primer error SHALL reconocer el esfuerzo sin atribuir la causa del error, conservar la pregunta y sus opciones, y contrastar la representación correcta con la respuesta elegida cuando ambas puedan representarse con el catálogo de grupos enteros.

#### Scenario: Contraste de seis grupos
- **GIVEN** el ejercicio es `6×4`, la respuesta elegida es `36` y es el primer intento
- **WHEN** se muestra la retroalimentación
- **THEN** se mantienen la pregunta y sus opciones, se registra `firstAttemptCorrect=false` una sola vez, y se contrastan visualmente seis grupos de cuatro con seis grupos de seis, sin escribir los totales `24` ni `36` ni afirmar por qué falló

#### Scenario: Alternativa conmutativa explícita
- **GIVEN** el ejercicio es `6×4` y se solicita una estrategia alternativa válida
- **WHEN** se ofrece otra representación
- **THEN** puede mostrarse cuatro grupos de seis como alternativa conmutativa, sin atribuir una causa al error

#### Scenario: Distractor no representable
- **GIVEN** la opción elegida no puede representarse con grupos enteros del catálogo
- **WHEN** se muestra la retroalimentación
- **THEN** no se inventa una representación del distractor y se explica el objetivo matemático sin atribuir una causa

### Requirement: Ofrece cambio de estrategia después de dificultad reiterada
La fase `reinforcement` SHALL reutilizar el contrato de esta capacidad para el disparador de dos errores consecutivos y su acción opcional «Otra forma». No SHALL crear una segunda detección, explicación o ruta de refuerzo paralela; el ejercicio equivalente seguirá fuera de la evaluación, estrellas, dominio y desbloqueos, y su estado SHALL quedar dentro del checkpoint de la misma sesión.

#### Scenario: Una única oferta contextual activa el refuerzo
- **DADO** que la pregunta alcanza dos errores consecutivos
- **CUANDO** la estrategia contextual ofrece apoyo
- **ENTONCES** la sesión puede entrar en `reinforcement` mediante esa única oferta, sin duplicar el ejercicio equivalente ni registrarlo como pregunta clásica.

#### Scenario: Otra forma tras dos errores
- **GIVEN** el niño ha cometido dos errores consecutivos en la misma pregunta
- **WHEN** solicita apoyo o el flujo ofrece apoyo
- **THEN** aparece opcionalmente «Otra forma», se ofrece una representación alternativa y un ejercicio equivalente distinto de refuerzo, sin repetir indefinidamente la misma explicación

#### Scenario: Refuerzo separado de la evaluación
- **GIVEN** se presenta un ejercicio equivalente de refuerzo
- **WHEN** el niño lo resuelve correctamente
- **THEN** no sustituye una pregunta evaluable, no cuenta como quinta pregunta, no suma estrellas, no desbloquea contenido y no revela la solución de la secuencia evaluable antes de tiempo

### Requirement: Conserva el estado y permite salidas sin penalización
El sistema SHALL conservar los intentos, pistas y el primer intento de la pregunta original al volver desde el refuerzo, resuelto o no. SHALL permitir reintentar, pedir ayuda o volver a Inicio con reintentos ilimitados y sin penalización.

#### Scenario: Regreso a la pregunta original
- **GIVEN** la pregunta tiene errores y pistas y el niño resolvió o abandonó el refuerzo
- **WHEN** vuelve a la pregunta original
- **THEN** se conservan sus intentos y pistas, `firstAttemptCorrect` permanece en `false` y un acierto del refuerzo no concede estrellas

#### Scenario: Acierto posterior
- **GIVEN** el primer intento fue incorrecto y después se responde correctamente la pregunta original
- **WHEN** se registra la evidencia
- **THEN** el primer intento permanece incorrecto y el acierto posterior no lo convierte en correcto

#### Scenario: Salida y reintento
- **GIVEN** el niño está resolviendo una pregunta
- **WHEN** elige reintentar, pedir ayuda o volver a Inicio
- **THEN** realiza la acción elegida, volver a Inicio no aplica penalización y los reintentos no tienen límite

### Requirement: Mantiene accesibilidad y degradación local del apoyo
Toda retroalimentación nueva SHALL ofrecer texto visible y la voz de Fola cuando esté disponible. Un fallo de audio o almacenamiento local SHALL dejar operables la pregunta, el apoyo y la navegación, conservando el juego gratuito y el modo invitado.

#### Scenario: Fallback de voz y almacenamiento
- **GIVEN** falla la reproducción de Fola o el almacenamiento local está bloqueado
- **WHEN** se muestra la retroalimentación o se inicia el refuerzo
- **THEN** el texto, los controles de toque/clic/teclado y la navegación permanecen disponibles sin llamada externa ni bloqueo
