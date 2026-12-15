# Spec Delta

## MODIFIED Requirements

### Requirement: Ofrece las seis familias autorizadas del catálogo

La aplicación SHALL conservar las seis familias autorizadas del catálogo infantil —Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación—, pero SHALL ofrecerlas al niño únicamente cuando sean seleccionadas como actividades del recorrido determinista de Aventura. SHALL no existir una entrada infantil directa al catálogo ni un menú infantil de prácticas independientes. Cada familia SHALL conservar sus objetivos, grados y mecánicas autorizados, y el área adulta SHALL mantener su acceso de administración al catálogo.

#### Scenario: Aventura consume las familias del catálogo
- **DADO** un plan de Aventura que selecciona una familia autorizada
- **CUANDO** el niño alcanza esa actividad durante el recorrido
- **ENTONCES** se presenta la mecánica de la familia dentro de Aventura, sin abrir un modo infantil independiente

#### Scenario: Catálogo de actividades de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1
- **CUANDO** se presenta el catálogo de actividades mediante el área adulta o una actividad seleccionada por Aventura
- **ENTONCES** se conservan Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación con sus objetivos, grados y mecánicas, sin una quinta pregunta evaluable ni mundos futuros

#### Scenario: Catálogo de minijuegos de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1 desde un contexto autorizado
- **CUANDO** se presenta el catálogo de actividades
- **ENTONCES** se conservan las seis familias con sus objetivos y dificultad, sin crear un menú infantil de modos independientes ni una quinta pregunta evaluable

#### Scenario: Catálogo de las seis familias de Mundo 1
- **DADO** que el jugador consulta las prácticas opcionales de Mundo 1 desde el área adulta o desde Aventura
- **CUANDO** se presenta una familia autorizada
- **ENTONCES** se conserva su objetivo y dificultad dentro del contrato del catálogo, sin ofrecer una ruta infantil directa al catálogo

#### Scenario: La práctica no sustituye la ronda
- **DADO** que el jugador está antes de iniciar o ha pausado una ronda clásica
- **CUANDO** entra en una actividad seleccionada por Aventura y sale de ella
- **ENTONCES** vuelve a una vista aprobada y la demostración, las cuatro preguntas y el estado de la ronda permanecen separados

#### Scenario: No hay entrada infantil directa al catálogo
- **DADO** que el niño se encuentra en Inicio o en la navegación infantil
- **CUANDO** consulta las opciones disponibles
- **ENTONCES** no aparece un enlace infantil directo a las prácticas del catálogo, mientras el área adulta conserva su acceso autorizado

#### Scenario: Las familias mantienen su contrato
- **DADO** que Aventura selecciona cualquiera de las seis familias
- **CUANDO** genera la actividad con una semilla local
- **ENTONCES** conserva los objetivos, grados, mecánicas, respuestas únicas y límites del catálogo sin crear una quinta pregunta evaluable ni alterar la progresión
