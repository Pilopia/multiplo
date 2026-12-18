# Spec Delta

## ADDED Requirements

### Requirement: Inicio comunica preparación y habilita una sola intención de entrada
Inicio SHALL renderizar un estado de preparación localizado antes de habilitar `Jugar gratis` o `Nueva aventura`. Mientras la aplicación prepara sus manejadores y locale efectivo, el estado SHALL explicar la espera sin exponer un control accionable que no funcione. Una sola activación válida recibida cuando el control ya está habilitado, o una única intención encolada durante la preparación si la implementación lo permite, SHALL producir como máximo una entrada al recorrido.

#### Scenario: JavaScript demorado no ofrece un botón mudo
- **DADO** una visita con locale guardado `es-419`, `pt-BR` o `en-US` y una demora controlada de 2,4 segundos al cargar la aplicación
- **CUANDO** el niño observa Inicio y pulsa durante la preparación
- **ENTONCES** ve un estado localizado de preparación y no se inicia una transición parcial ni se pierde una activación habilitada posteriormente

#### Scenario: La primera activación habilitada entra una sola vez
- **DADO** Inicio está listo y se muestra `Jugar gratis` o `Nueva aventura`
- **CUANDO** el niño activa el control una vez, incluso si el evento de puntero produce más de una señal equivalente
- **ENTONCES** se abre una sola bienvenida y no se crean transiciones duplicadas ni una pantalla intermedia vacía

### Requirement: Las entradas infantiles conservan invitado y llegan a una actividad real
Las rutas `Jugar gratis` y `Nueva aventura` SHALL conservar el acceso invitado sin identidad obligatoria y SHALL llevar la continuación de bienvenida hasta la primera actividad interactiva del plan vigente, con consigna y controles visibles. Este delta SHALL NOT cambiar la actividad asignada ni sus reglas de respuesta.

#### Scenario: Jugar gratis llega al primer ejercicio
- **DADO** un niño invitado que entra por `Jugar gratis` en un viewport táctil
- **CUANDO** la bienvenida está activa y pulsa `Continuar` una vez
- **ENTONCES** aparece la primera actividad interactiva con su consigna y controles operables, no solo un cambio de pantalla

#### Scenario: Nueva aventura llega al primer ejercicio
- **DADO** un niño invitado que entra por `Nueva aventura` con la aplicación cargada
- **CUANDO** pulsa `Continuar` una vez
- **ENTONCES** observa la misma primera actividad que asigna el plan vigente y `Continuar` no ejecuta un segundo avance
