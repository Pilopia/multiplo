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

Con las reglas versionadas vigentes, el motor SHALL consumir el disparador único `consecutiveErrors` y la fase `reinforcement` ya existentes para permitir proponer una representación alternativa o distinta y un ejercicio diferente pero equivalente. No SHALL volver a detectar los dos errores ni crear una ruta de refuerzo paralela. La adaptación SHALL ser opcional, conservar el control del niño, no cambiar una pregunta ya presentada y no modificar el desbloqueo ni el puntaje histórico.

#### Scenario: Dos errores proponen refuerzo equivalente
- **DADO** que una actividad registra dos errores consecutivos
- **CUANDO** el motor adapta la práctica
- **ENTONCES** ofrece una representación alternativa o distinta y un ejercicio equivalente diferente, sin modificar desbloqueos, puntaje histórico ni la pregunta ya presentada

#### Scenario: Una sola oferta de refuerzo
- **DADO** que una pregunta alcanza dos errores consecutivos
- **CUANDO** el flujo contextual y el motor procesan el disparador
- **ENTONCES** existe una sola oferta de `reinforcement`, sin segunda detección, explicación duplicada ni ruta paralela

#### Scenario: Rechazo de refuerzo conserva el flujo
- **DADO** que el motor ofrece apoyo adaptativo
- **CUANDO** el niño lo rechaza o continúa con la actividad original
- **ENTONCES** el juego continúa sin penalización, sin reintentos agresivos y sin alterar la evaluación o la progresión

### Requirement: Mantiene separadas adaptación, evaluación y progresión

La adaptación SHALL modificar únicamente la selección de práctica, refuerzo o representación. SHALL conservar resultados previos, el primer intento, el repaso separado, las estrellas de 0–4, los desbloqueos no regresivos, la condición de tabla 1 de al menos 3/4, la condición de tablas 2–10 de dos de las últimas tres rondas calificadas y siete factores `b` distintos inicialmente correctos, sin crear tabla 11.

#### Scenario: Refuerzo no cuenta como evaluación
- **DADO** que se presenta un ejercicio equivalente de refuerzo
- **CUANDO** el niño lo resuelve o lo abandona
- **ENTONCES** no cuenta como pregunta evaluable ni repaso, no suma estrellas, no altera factores de dominio y no desbloquea contenido

#### Scenario: Tabla 10 conserva los límites
- **DADO** que la actividad pertenece a la tabla 10
- **CUANDO** se ejecuta una decisión adaptativa
- **ENTONCES** se mantienen las reglas de cobertura y progresión vigentes, no aparece tabla 11 y ningún desbloqueo retrocede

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
