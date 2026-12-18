# Spec Delta

## ADDED Requirements

### Requirement: La bienvenida completa una transición idempotente y acotada
La bienvenida SHALL aceptar una única continuación por ciclo de entrada y SHALL completar la preparación de la primera actividad sin esperar indefinidamente a ningún recurso auxiliar. Las activaciones concurrentes o repetidas SHALL ignorarse después de confirmar la transición, sin duplicar el ciclo, la actividad ni la evidencia.

#### Scenario: Continuar una vez muestra actividad y controles
- **DADO** una bienvenida activa para un plan nuevo desde cualquiera de las dos entradas infantiles
- **CUANDO** el niño pulsa `Continuar` una vez
- **ENTONCES** la vista resultante contiene la primera actividad interactiva, su consigna y sus controles, y el ciclo conserva el plan asignado

#### Scenario: Doble activación no duplica la transición
- **DADO** una bienvenida lista y una acción de continuación que inicia la transición
- **CUANDO** llegan dos activaciones de `Continuar` antes de que termine el render de la actividad
- **ENTONCES** se presenta una sola primera actividad, con un solo avance confirmado y sin registro duplicado

### Requirement: La entrada no depende de la finalización de la narración
La transición de bienvenida SHALL continuar cuando la narración aprobada esté disponible, tarde, sea rechazada por el navegador o falle. El texto equivalente y la actividad SHALL permanecer utilizables, sin espera indefinida ni reintentos agresivos.

#### Scenario: Narración disponible no retrasa el juego
- **DADO** una bienvenida cuya narración aprobada puede reproducirse
- **CUANDO** el niño pulsa `Continuar`
- **ENTONCES** la primera actividad aparece sin esperar a que termine el audio

#### Scenario: Narración fallida conserva la continuidad
- **DADO** una bienvenida cuyo audio está ausente, demorado o rechaza la reproducción
- **CUANDO** el niño pulsa `Continuar`
- **ENTONCES** el texto de bienvenida y la primera actividad siguen disponibles y no se realizan reintentos automáticos agresivos
