# Spec Delta

## ADDED Requirements

### Requirement: Guarda y recupera el estado parcial de una interacción
El sistema SHALL incluir en el checkpoint local confirmado la identidad estable del ciclo, actividad y ejercicio, posición, intento actual, intentos ya registrados, ayudas usadas, feedback de resolución, datos parciales de la mecánica y si la actividad puede continuar. SHALL escribir después de cada interacción relevante confirmada y SHALL conservar marcadores que impidan duplicar un intento, resultado o feedback al reanudar.

#### Scenario: Recupera una agrupación parcial sin duplicar
- **DADO** una agrupación parcial con una selección confirmada, una ayuda usada y un intento registrado
- **CUANDO** el niño recarga desde el recorrido infantil
- **ENTONCES** vuelve el mismo plan, actividad, posición, estado parcial, intento y feedback, y el historial contiene una sola instancia de lo ya confirmado

#### Scenario: Cada interacción relevante actualiza el checkpoint
- **DADO** un ejercicio interactivo recuperable
- **CUANDO** el niño confirma una modificación, solicita una ayuda, registra un intento o recibe feedback de resolución
- **ENTONCES** se actualiza el checkpoint del namespace activo con el estado confirmado más reciente sin requerir una acción manual de guardar

### Requirement: Conserva snapshots antiguos compatibles sin perder progreso
El sistema SHALL reconocer snapshots antiguos que contengan un subconjunto compatible del estado, completar únicamente valores derivados seguros y preservar campos desconocidos, intentos y progreso válido. Un snapshot incompatible o corrupto SHALL quedar fuera de la recuperación activa sin borrar el snapshot ni el progreso válido de otros namespaces.

#### Scenario: Snapshot antiguo conserva lo recuperable
- **DADO** un snapshot antiguo con plan, índice, identidad de actividad e historial de intentos pero sin datos parciales nuevos
- **CUANDO** se carga el recorrido
- **ENTONCES** se recupera el estado compatible, se deja la actividad en modo continuable según los datos disponibles y no se borra ningún campo desconocido

#### Scenario: Snapshot incompatible no destruye progreso
- **DADO** un snapshot con versión no soportada y otro snapshot válido de un perfil distinto
- **CUANDO** se intenta recuperar el primero
- **ENTONCES** se inicia una actividad segura o se ofrece continuar como corresponda, se conserva el snapshot antiguo y el perfil distinto mantiene intacto su progreso
