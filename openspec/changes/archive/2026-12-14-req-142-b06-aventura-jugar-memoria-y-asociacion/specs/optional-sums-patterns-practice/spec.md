# Spec Delta

## ADDED Requirements

### Requirement: Memoria/asociación ofrece tres relaciones equivalentes

La actividad de Memoria/asociación SHALL generar tarjetas en pares para exactamente una de estas relaciones por instancia: grupo↔suma, suma↔producto u operación↔producto. Cada tarjeta SHALL mostrar una representación válida del mismo objetivo dirigido y no SHALL revelar visualmente su pareja antes de ser elegida.

#### Scenario: Grado inicial comienza sin parejas visibles
- **DADO** una partida nueva de grado inicial
- **CUANDO** se abre la actividad de Memoria/asociación
- **ENTONCES** aparecen cuatro tarjetas boca abajo que forman dos pares, ninguna pareja está asociada ni resuelta y no se muestra la solución en el frente de las tarjetas

#### Scenario: Las relaciones conservan la orientación matemática
- **DADO** una instancia dirigida `a×b`
- **CUANDO** se prepara una relación de grupo↔suma, suma↔producto u operación↔producto
- **ENTONCES** las dos tarjetas representan la misma equivalencia, conservan `a×b = a grupos de b` y usan factores entre 1 y 10

### Requirement: Los grados se distinguen por cantidad de pares

La selección de grado SHALL usar exactamente 2 pares para exploración visual, 3 pares para resolución con apoyo y 4 pares para resolución autónoma. La semilla y versión SHALL reproducir el mismo inventario, relación, orden inicial y posiciones para la misma entrada.

#### Scenario: Cantidad de pares por grado
- **DADO** una semilla válida y cada uno de los tres grados habilitados
- **CUANDO** se genera la actividad
- **ENTONCES** el grado de exploración contiene 2 pares, el grado con apoyo 3 y el grado autónomo 4, sin duplicar una tarjeta dentro de la partida

### Requirement: La resolución depende de las tarjetas reveladas

La actividad SHALL revelar una tarjeta al seleccionarla y SHALL confirmar un intento únicamente cuando hay dos tarjetas reveladas. Un par incompatible SHALL ocultarse y quedar disponible sin consumir ni resolver pares; un par compatible SHALL permanecer asociado y dejar de estar disponible. La actividad SHALL avanzar solo cuando todos los pares estén completos.

#### Scenario: Par incompatible vuelve a quedar disponible
- **DADO** que hay dos tarjetas incompatibles sin resolver
- **CUANDO** el niño revela la primera y luego la segunda
- **ENTONCES** se informa que no forman pareja, ambas vuelven a estar disponibles y la cantidad de pares completos no cambia

#### Scenario: Par compatible se conserva
- **DADO** que hay dos tarjetas compatibles sin resolver
- **CUANDO** el niño las revela y confirma el intento
- **ENTONCES** el sistema las deja asociadas, incrementa en uno los pares completos y no permite que esas tarjetas vuelvan a participar

### Requirement: La actividad es accesible y no penaliza memoria o velocidad

La actividad SHALL permitir revelar, confirmar y continuar mediante teclado, toque o clic con foco visible, nombres textuales y feedback equivalente. SHALL ofrecer texto aunque falle el audio y SHALL NOT usar tiempo, velocidad, color o memoria como error matemático ni modificar estrellas, dominio o desbloqueos.

#### Scenario: Completa un par con teclado
- **DADO** una tarjeta enfocada y otra tarjeta disponible
- **CUANDO** el niño navega con teclado, revela ambas y confirma el par
- **ENTONCES** las mismas transiciones y el mismo feedback se producen que con clic o toque, sin requerir arrastre ni llamada a una función interna
