# Spec Delta

## ADDED Requirements

### Requirement: La QA verifica el bloqueo y la resolución del primer ejercicio

La cobertura de este Change SHALL verificar en Chromium/Puppeteer local, con datos sintéticos y red externa bloqueada, los estados inicial, intento bloqueado, error, acierto, respuesta posterior ignorada y avance único. SHALL actualizar la regresión que permitía saltar el calentamiento sin responder y SHALL mantener separada la cobertura de omisión de retos opcionales. El E2E SHALL aceptar `MULTIPLO_STAGING_URL` como base opcional para la ejecución posterior al merge, sin exigir staging antes de PR1 ni invocar manejadores para sustituir la interacción visible.

#### Scenario: La regresión impide saltar el calentamiento
- **DADO** un navegador local con un invitado y una aventura nueva
- **CUANDO** intenta continuar sin responder, se equivoca, acierta y continúa
- **ENTONCES** las dos primeras acciones no cambian el índice, el error no revela la solución, el acierto habilita el avance y una respuesta posterior no altera el resultado

#### Scenario: La interacción es accesible y responsive
- **DADO** el primer ejercicio en 360 px
- **CUANDO** se recorre con Tab y se activan controles con Enter/Espacio
- **ENTONCES** todos los controles esenciales tienen foco y nombre accesibles, no hay overflow horizontal y el recorrido alcanza la siguiente actividad

#### Scenario: La prueba conserva el alcance de staging
- **DADO** que `MULTIPLO_STAGING_URL` está definida en un entorno posterior al merge
- **CUANDO** se inicia el smoke E2E
- **ENTONCES** navega a esa URL base; sin esa variable, el recorrido usa el servidor local y no realiza solicitudes a GitHub Pages, API pública ni staging LAN antes de PR1
