## MODIFIED Requirements

### Requirement: Mantiene separadas adaptación, evaluación y progresión

La adaptación SHALL operar sobre la selección de actividades, apoyos, representaciones y variedad de la aventura. SHALL conservar resultados previos, primer intento, ayudas, repaso separado, historial y desbloqueos no regresivos. El avance de la aventura SHALL usar la evidencia autónoma definida por el ciclo —al menos 3 aciertos autónomos en 4 oportunidades recientes, dos formatos y dos ciclos distintos— y no SHALL usar como criterio los umbrales clásicos de ronda, estrellas, velocidad, audio o falta de respuesta.

#### Scenario: Adaptación no declara dominio
- **DADO** un acierto posterior a una pista o representación guiada
- **CUANDO** el motor decide el siguiente apoyo
- **ENTONCES** conserva la evidencia de ayuda y no lo cuenta como acierto autónomo de dominio

#### Scenario: Decisión determinista de aventura
- **DADO** el mismo snapshot, versión y semilla
- **CUANDO** se planifica dos veces el siguiente ciclo
- **ENTONCES** la selección, apoyo y razón son idénticos y permanecen aislados por namespace

#### Scenario: Refuerzo no cuenta como evaluación
- **DADO** un reto o refuerzo opcional
- **CUANDO** se resuelve o se omite
- **ENTONCES** no suma dominio, estrellas ni desbloqueos

#### Scenario: Tabla 10 conserva los límites
- **DADO** una actividad de tabla 10
- **CUANDO** se adapta el siguiente paso
- **ENTONCES** no aparece tabla 11 y ningún desbloqueo retrocede

### Requirement: Adapta apoyo y variedad después de dificultad reiterada

Con las reglas de aventura versionadas vigentes, el motor SHALL consumir el disparador único `consecutiveErrors` o una solicitud de ayuda para ofrecer otra representación, menor dificultad, descanso o ejercicio equivalente dentro de la fase `practice`. No SHALL volver a detectar los errores ni crear una fase `reinforcement` o una ruta de refuerzo paralela. La adaptación SHALL ser opcional, conservar el control del niño, no cambiar una actividad ya presentada y no modificar la evidencia autónoma, desbloqueos ni historial clásico.

#### Scenario: Dos errores adaptan el entrenamiento
- **DADO** que una actividad registra dos errores consecutivos
- **CUANDO** el motor adapta el siguiente paso
- **ENTONCES** ofrece una representación alternativa o ejercicio equivalente dentro de `practice`, sin crear una fase adicional ni modificar el historial

#### Scenario: Dos errores proponen refuerzo equivalente
- **DADO** que una actividad registra dos errores consecutivos
- **CUANDO** el motor adapta el entrenamiento
- **ENTONCES** ofrece una representación alternativa o un ejercicio equivalente dentro de `practice`, sin modificar desbloqueos, puntaje histórico ni la actividad ya presentada

#### Scenario: Una sola oferta de apoyo
- **DADO** que una actividad alcanza dos errores consecutivos o el niño solicita ayuda
- **CUANDO** el flujo contextual y el motor procesan el disparador
- **ENTONCES** existe una sola oferta de apoyo, sin segunda detección, explicación duplicada ni ruta paralela

#### Scenario: Una sola oferta de refuerzo
- **DADO** que una actividad alcanza dos errores consecutivos
- **CUANDO** el flujo contextual y el motor procesan el disparador
- **ENTONCES** existe una sola oferta de apoyo dentro de `practice`, sin una fase `reinforcement`, segunda detección ni explicación duplicada

#### Scenario: Rechazo de apoyo conserva el flujo
- **DADO** que el motor ofrece apoyo adaptativo dentro del entrenamiento
- **CUANDO** el niño lo rechaza o continúa con la actividad original
- **ENTONCES** el juego continúa sin penalización, sin reintentos agresivos y sin alterar la evaluación o la progresión

#### Scenario: Rechazo de refuerzo conserva el flujo
- **DADO** que el motor ofrece apoyo adaptativo dentro del entrenamiento
- **CUANDO** el niño lo rechaza o continúa con la actividad original
- **ENTONCES** el juego continúa sin penalización, sin reintentos agresivos, sin crear una fase independiente y sin alterar la evaluación o la progresión
