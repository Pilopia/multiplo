## MODIFIED Requirements

### Requirement: Desbloquea con tres aciertos del primer intento

La ruta de aventura SHALL conservar tablas 1–10, la semántica `a×b = a grupos de b`, la migración idempotente, los perfiles aislados y los desbloqueos no regresivos. Para esta ruta, el avance SHALL requerir al menos 3 aciertos autónomos en 4 oportunidades recientes del objetivo, en dos formatos y dos ciclos distintos; no SHALL aplicar simultáneamente los umbrales históricos 3/4 de una ronda, dos de tres rondas ni siete factores como condición de la aventura. Las estrellas y el historial clásico SHALL conservarse con su procedencia y no SHALL convertirse en dominio.

#### Scenario: Avance autónomo de aventura
- **DADO** un objetivo con cuatro oportunidades recientes, tres aciertos autónomos, dos formatos y dos ciclos
- **CUANDO** se evalúa el siguiente avance
- **ENTONCES** puede avanzar sin retirar desbloqueos previos ni usar estrellas como evidencia

#### Scenario: Migración no fabrica evidencia
- **DADO** progreso clásico válido de tablas 1–10
- **CUANDO** se inicia una aventura
- **ENTONCES** conserva el progreso e historial con procedencia, no fabrica oportunidades autónomas y nunca ofrece tabla 11

#### Scenario: Una ronda no basta
- **DADO** una sola ronda completada
- **CUANDO** se evalúa una aventura nueva
- **ENTONCES** no se fabrica evidencia adicional para habilitar avance

#### Scenario: Dominio con dos condiciones
- **DADO** evidencia autónoma suficiente en dos formatos y dos ciclos
- **CUANDO** se evalúa el objetivo
- **ENTONCES** puede avanzar con el criterio de aventura

#### Scenario: Requisito pendiente visible
- **DADO** que faltan oportunidades autónomas
- **CUANDO** se consulta el progreso
- **ENTONCES** se muestran las condiciones pendientes sin declarar dominio

#### Scenario: Umbral correcto
- **DADO** cuatro oportunidades recientes con tres aciertos autónomos
- **CUANDO** se cierra la evaluación
- **ENTONCES** se aplica el umbral de aventura sin retirar desbloqueos

#### Scenario: Desbloqueo con cuatro aciertos
- **DADO** cuatro aciertos autónomos recientes
- **CUANDO** se evalúa el objetivo
- **ENTONCES** se conserva la evidencia y puede habilitarse el siguiente grado

#### Scenario: Umbral insuficiente con respuestas corregidas
- **DADO** respuestas correctas obtenidas después de ayuda
- **CUANDO** se evalúa el avance
- **ENTONCES** no se cuentan como autonomía y se permite reforzar sin castigo

#### Scenario: No ofrece un nivel posterior inexistente
- **DADO** el objetivo de tabla 10
- **CUANDO** alcanza el criterio de avance
- **ENTONCES** no se ofrece tabla 11

#### Scenario: Repaso independiente
- **DADO** un resultado de repaso
- **CUANDO** se cierra el ciclo
- **ENTONCES** permanece separado de la evidencia autónoma y no bloquea el progreso válido

### Requirement: Abre y desbloquea niveles de forma secuencial

El sistema SHALL abrir inicialmente solo la tabla 1 y conservar abiertas las tablas ya desbloqueadas. En la ruta de aventura, el avance SHALL requerir al menos 3 aciertos autónomos en 4 oportunidades recientes del objetivo, en dos formatos y dos ciclos distintos; no SHALL aplicar como condición de aventura el umbral clásico 3/4 de una ronda, dos de las últimas tres rondas calificadas ni siete factores `b`. El historial clásico, las estrellas y la evidencia de aventura SHALL conservarse separados y con procedencia.

#### Scenario: Apertura inicial
- **DADO** que comienza la progresión sin avance previo
- **CUANDO** se consulta la disponibilidad de los niveles
- **ENTONCES** la tabla 1 está abierta inicialmente y las tablas 2–10 están bloqueadas de forma secuencial

#### Scenario: Avance autónomo de aventura
- **DADO** un objetivo con cuatro oportunidades recientes, tres aciertos autónomos, dos formatos y dos ciclos
- **CUANDO** se evalúa el siguiente avance
- **ENTONCES** puede abrirse el siguiente nivel sin consultar los umbrales clásicos ni retirar desbloqueos previos

#### Scenario: Conserva un nivel abierto después de fallos
- **DADO** una tabla ya está abierta
- **CUANDO** se producen fallos posteriores en una actividad o ciclo de ese nivel
- **ENTONCES** la tabla sigue disponible y no se bloquea ni pierde desbloqueos por esos fallos

#### Scenario: Una ronda perfecta no completa el dominio por sí sola en tablas 2 a 10
- **DADO** una ronda histórica de las tablas 2–10 obtiene 4/4 aciertos iniciales, pero faltan oportunidades autónomas, formatos o ciclos
- **CUANDO** se muestra el resultado y el progreso de aventura
- **ENTONCES** se conserva la estrella histórica, pero no se declara dominio ni se desbloquea el siguiente nivel por ese resultado aislado

#### Scenario: Tabla 1 avanza con una ronda suficiente
- **DADO** la tabla 1 está abierta y una ronda clásica obtiene al menos 3 de 4 aciertos iniciales
- **CUANDO** se cierra la ronda
- **ENTONCES** se conserva el historial clásico, pero la aventura solo habilita avance cuando también cumple su criterio de oportunidades autónomas, formatos y ciclos

#### Scenario: Evidencia clásica separada
- **DADO** progreso histórico con rondas, estrellas o factores `b` del motor clásico
- **CUANDO** se inicia o evalúa la aventura
- **ENTONCES** se conserva la evidencia con su procedencia y no se fabrica evidencia autónoma ni se convierte en dominio de aventura

#### Scenario: Tabla 10 conserva los límites
- **DADO** que el objetivo actual es la tabla 10 y cumple el criterio de aventura
- **CUANDO** se evalúa el avance
- **ENTONCES** no se ofrece tabla 11 y ningún desbloqueo existente retrocede
