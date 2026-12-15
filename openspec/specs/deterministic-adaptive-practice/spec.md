# deterministic-adaptive-practice Specification

## Purpose

Define una adaptación local, conservadora y reproducible que use evidencia educativa disponible para elegir práctica, apoyo y representación sin etiquetar capacidades ni modificar la evaluación o la progresión del juego.

## Requirements

### Requirement: Selecciona un modo versionado sin etiquetar capacidades

El motor SHALL seleccionar únicamente entre `greater_support`, `standard` y `greater_challenge` mediante configuración versionada de frecuencias y umbrales. No SHALL mostrar ni persistir etiquetas de capacidad para el niño, no SHALL inventar umbrales pedagógicos aprobados y SHALL marcar los parámetros iniciales como pendientes de evaluación escolar sin bloquear el desarrollo local.

#### Scenario: Modos disponibles sin etiqueta
- **DADO** que están versionados `greater_support`, `standard` y `greater_challenge`
- **CUANDO** se solicita una recomendación inicial
- **ENTONCES** el motor elige uno de esos modos sin exponer etiquetas visibles o privadas de capacidad ni reclamar eficacia escolar

#### Scenario: Historial insuficiente usa estándar
- **DADO** que el historial local no contiene evidencia suficiente
- **CUANDO** el jugador elige una actividad
- **ENTONCES** se usa `standard`, el estado queda sin evaluar y no se declara dominio

### Requirement: Funciona sin recomendación externa ni supervisor

El motor SHALL funcionar con el contrato local. `standard` SHALL ser el modo base o de respaldo cuando la evidencia local sea insuficiente; la ausencia de recomendación externa autorizada o supervisor no SHALL impedir que la evidencia local seleccione `greater_support` o `greater_challenge`. Una recomendación externa autorizada, si estuviera presente en el contrato, SHALL ser solo una sugerencia inicial y no SHALL crear un endpoint, bloquear el juego ni restringir el acceso invitado.

#### Scenario: Ausencia de recomendación externa
- **DADO** que el contrato local no contiene una recomendación externa ni supervisor
- **CUANDO** el usuario practica
- **ENTONCES** el motor decide con la evidencia local disponible —usando `standard` solo si esa evidencia es insuficiente—, no se inventa un endpoint y todo el juego permanece disponible

### Requirement: Consume evidencia local sin inferencias inventadas

La decisión SHALL poder consumir primer intento, errores repetidos, ayudas, autonomía, transferencia, retención, actividad y evidencia disponible. No SHALL usar velocidad aislada, inferir transferencia o retención sin evidencia suficiente, ni fabricar eventos para completar un snapshot.

#### Scenario: Evidencia ausente no se fabrica
- **DADO** que el snapshot no contiene evidencia suficiente de transferencia o retención
- **CUANDO** el motor planifica la adaptación
- **ENTONCES** conserva esas señales como ausentes, no infiere transferencia o retención y no registra eventos inventados

#### Scenario: Acierto con ayuda no es dominio autónomo
- **DADO** que una actividad termina acertada después de una pista o ayuda
- **CUANDO** el motor evalúa la autonomía
- **ENTONCES** no equivale a un acierto inicial autónomo, no declara dominio autónomo y no cambia las reglas de desbloqueo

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

### Requirement: Produce una decisión determinista y auditable localmente

Con el mismo snapshot de evidencia, versión, configuración y semilla, el motor SHALL producir la misma decisión, incluyendo modo, apoyo, representación, variante y motivo técnico no identificable. La decisión SHALL quedar registrada localmente de forma compatible con el historial, sin datos personales, backend nuevo ni dashboard.

#### Scenario: Empate determinista
- **DADO** el mismo historial local o snapshot, versión, configuración y semilla, con dos alternativas empatadas
- **CUANDO** se planifica dos veces
- **ENTONCES** ambas decisiones son idénticas y el registro contiene un motivo técnico no identificable

#### Scenario: Cambio de perfil aísla la decisión
- **DADO** que existen snapshots locales separados para invitado y perfiles autorizados
- **CUANDO** cambia el namespace activo y se planifica una actividad
- **ENTONCES** solo se consume la evidencia del namespace seleccionado y no se mezclan decisiones, historiales ni motivos

### Requirement: Degrada de forma segura y conserva la experiencia existente

Ante evidencia inválida, almacenamiento fallido, audio ausente o ausencia de datos, el juego SHALL continuar localmente con `standard` o la última práctica segura, texto visible, controles accesibles y voz Fola cuando esté disponible. No SHALL introducir IA en runtime, framework pesado, nuevas dependencias de audio, cuenta obligatoria, servicio externo ni bloqueo del juego invitado.

#### Scenario: Fallo de almacenamiento o audio
- **DADO** que falla el almacenamiento local o no está disponible un clip Fola
- **CUANDO** se registra o presenta una decisión adaptativa
- **ENTONCES** la partida, el texto, los controles, la navegación y el fallback textual siguen operables sin llamada externa ni bloqueo

### Requirement: Verifica los casos adaptativos sin tráfico remoto

La validación SHALL usar datos sintéticos, mocks y activos locales, y SHALL cubrir historial insuficiente, recomendación externa ausente, dos errores, acierto con pista, historial con repaso, empate determinista, cambio de perfil, rechazo de refuerzo, tabla 10, evidencia insuficiente y regresiones de desbloqueo. No SHALL consultar repositorios, sitios, DNS, API pública, servidores ni servicios externos.

#### Scenario: Suite local de adaptación
- **DADO** un entorno local con configuración versionada y datos sintéticos
- **CUANDO** se ejecutan las pruebas unitarias y de navegador declaradas
- **ENTONCES** existe evidencia observable de todos los casos adaptativos y ningún caso abre tráfico remoto o altera infraestructura

### Requirement: La adaptación distingue pista, fallo posterior y representación más fácil

El motor SHALL consumir una sola secuencia por ejercicio: dos errores consecutivos habilitan una oferta de pista; únicamente si la pista fue usada y el siguiente intento falla, habilita una oferta de representación más fácil del mismo objetivo. Cada oferta SHALL ser voluntaria, determinista para el mismo snapshot y semilla, y no SHALL volver a detectar errores ni crear una ruta paralela. La ayuda, la representación alternativa y sus resultados SHALL permanecer separados de la evidencia autónoma, sin modificar nivel persistente, estrellas, desbloqueos ni historial clásico.

#### Scenario: La pista se ofrece una sola vez tras dos errores
- **DADO** un snapshot de un ejercicio obligatorio con dos errores consecutivos y sin pista usada
- **CUANDO** el motor calcula el siguiente apoyo
- **ENTONCES** devuelve una única oferta de pista para el mismo objetivo, sin revelar la respuesta y sin cambiar el nivel persistente

#### Scenario: La alternativa depende de haber usado la pista
- **DADO** un ejercicio cuya pista fue usada y cuyo siguiente intento volvió a fallar
- **CUANDO** el motor calcula el siguiente apoyo
- **ENTONCES** devuelve una oferta voluntaria de representación más fácil del mismo objetivo y marca la ruta como asistida, sin contarla como dominio autónomo

#### Scenario: Un fallo sin pista no salta directamente a la alternativa
- **DADO** un ejercicio con dos errores consecutivos cuya pista fue rechazada o no fue usada
- **CUANDO** el motor calcula el apoyo siguiente
- **ENTONCES** conserva disponible la actividad original y no ofrece la representación más fácil como consecuencia del fallo hasta que exista un uso de pista seguido de otro fallo

#### Scenario: El mismo contexto produce la misma oferta
- **DADO** el mismo snapshot, versión, configuración y semilla, incluyendo contador y estado de ayuda
- **CUANDO** se planifica dos veces el apoyo del ejercicio
- **ENTONCES** el tipo, objetivo, representación y motivo técnico de la oferta son idénticos y no contienen datos personales
