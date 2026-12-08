## MODIFIED Requirements

### Requirement: Ofrece cambio de estrategia después de dificultad reiterada

La fase `reinforcement` SHALL reutilizar el contrato de esta capacidad para el disparador de dos errores consecutivos y su acción opcional «Otra forma». No SHALL crear una segunda detección, explicación o ruta de refuerzo paralela; el ejercicio equivalente seguirá fuera de la evaluación, estrellas, dominio y desbloqueos, y su estado SHALL quedar dentro del checkpoint de la misma sesión.

#### Scenario: Una única oferta contextual activa el refuerzo
- **DADO** que la pregunta alcanza dos errores consecutivos
- **CUANDO** la estrategia contextual ofrece apoyo
- **ENTONCES** la sesión puede entrar en `reinforcement` mediante esa única oferta, sin duplicar el ejercicio equivalente ni registrarlo como pregunta clásica.

#### Scenario: Otra forma tras dos errores
- **DADO** el niño ha cometido dos errores consecutivos en la misma pregunta
- **CUANDO** solicita apoyo o el flujo ofrece apoyo
- **ENTONCES** aparece opcionalmente «Otra forma», se ofrece una representación alternativa y un ejercicio equivalente distinto de refuerzo, sin repetir indefinidamente la misma explicación.

#### Scenario: Refuerzo separado de la evaluación
- **DADO** se presenta un ejercicio equivalente de refuerzo
- **CUANDO** el niño lo resuelve correctamente
- **ENTONCES** no sustituye una pregunta evaluable, no cuenta como quinta pregunta, no suma estrellas, no desbloquea contenido y no revela la solución de la secuencia evaluable antes de tiempo.
