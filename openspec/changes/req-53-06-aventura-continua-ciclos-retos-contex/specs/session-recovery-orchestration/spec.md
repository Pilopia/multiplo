## MODIFIED Requirements

### Requirement: Persiste el checkpoint antes de cada transición

El sistema SHALL conservar el mismo almacén y namespace del checkpoint existente y escribir nuevos checkpoints con `version: 2`. El sobre SHALL conservar `namespace`, `profileId`, `productId`, `sessionId`/`cycleId`, `terminal` y el plan inmutable completo en `plan`, fuera de `state`. El plan v2 SHALL admitir 5–13 actividades distribuidas entre `warming`, `practice` y `closing`, con 1–3, 3–7 y 1–3 actividades respectivamente; `state` SHALL contener solo el estado operativo necesario y respetar 16384 bytes. La lectura SHALL aceptar checkpoint v1, validar `namespace`, `profileId`, `productId` y `terminal`, y migrarlo de forma repetible a v2 sin fabricar resultados ni borrar historial. Un plan v1 de cuatro actividades SHALL ser únicamente una excepción de compatibilidad de solo lectura, no un plan de aventura v2 válido. No se creará un segundo formato o almacén.

#### Scenario: Guarda un plan de aventura grande
- **DADO** un plan v2 de aventura cuyo plan completo supera 16384 bytes
- **CUANDO** se escribe el checkpoint
- **ENTONCES** el plan permanece fuera de `state`, `state` no supera 16384 bytes y se conservan namespace, perfil, producto y terminal

#### Scenario: Migra un checkpoint v1
- **DADO** un checkpoint v1 válido con cuatro actividades, contexto correcto y no terminal
- **CUANDO** se recupera
- **ENTONCES** se lee como excepción de compatibilidad de solo lectura, migra de forma repetible al sobre v2, conserva los marcadores y no duplica evidencia; el plan no se considera un plan de aventura v2 nuevo válido

#### Scenario: Migra la fase histórica de refuerzo
- **DADO** un checkpoint v1 válido cuyo `state.phase` es `reinforcement`
- **CUANDO** se recupera
- **ENTONCES** la fase se mapea a `practice` y conserva `activityIndex`, intentos y marcadores sin perder continuidad ni crear una fase v2 adicional

#### Scenario: Rechaza contexto o terminal inválido
- **DADO** un checkpoint v1 o v2 de otro namespace/producto o marcado terminal
- **CUANDO** se intenta recuperar
- **ENTONCES** se rechaza antes de rehidratar y no se crea una finalización ficticia

#### Scenario: Guarda antes de avanzar
- **DADO** una transición confirmada de aventura
- **CUANDO** cambia la actividad o fase
- **ENTONCES** persiste primero un checkpoint v2 compatible

#### Scenario: Recupera la actividad tras una recarga
- **DADO** un checkpoint v2 válido
- **CUANDO** se recarga la aplicación
- **ENTONCES** recupera el mismo ciclo, plan, actividad y semilla

#### Scenario: Persiste un checkpoint invitado y un plan grande
- **DADO** un invitado con plan cuyo JSON completo supera 16384 bytes
- **CUANDO** se escribe el checkpoint
- **ENTONCES** el plan queda fuera de `state` y `state` respeta el límite

#### Scenario: Rechaza un checkpoint manipulado de otro contexto
- **DADO** un checkpoint con namespace, perfil o producto distinto
- **CUANDO** se intenta recuperar
- **ENTONCES** se rechaza antes de exponer el estado

### Requirement: Organiza una sesión con plan versionado y fases explícitas

El sistema SHALL crear un plan local inmutable con identificador, versión, semilla, objetivo, actividades, fase, índice, intentos, primer intento, pistas y estados independientes de ayuda y audio. Las únicas fases de aventura SHALL ser `warming`, `practice` y `closing`, correspondientes a calentamiento, entrenamiento y estiramiento; el entrenamiento podrá contener descubrimiento, práctica, refuerzo y reto contextual sin crear una fase `reinforcement`. La orientación de cinco a diez minutos SHALL ser informativa y no un temporizador.

#### Scenario: Organiza una aventura con tres fases
- **DADO** un plan de aventura iniciado
- **CUANDO** se crea la sesión local
- **ENTONCES** conserva su plan y semilla, presenta calentamiento, entrenamiento y estiramiento, y permite omitir un reto contextual sin abandonar el ciclo

#### Scenario: Organiza una sesión con calentamiento, práctica y cierre
- **DADO** un plan de sesión iniciado
- **CUANDO** se crea la sesión local
- **ENTONCES** conserva su plan y semilla durante el ciclo, presenta conceptos previos en `warming`, trabaja el objetivo y sus apoyos en `practice`, y muestra en `closing` un resumen amable con continuar o salir

#### Scenario: La adaptación no crea una fase adicional
- **DADO** que el niño comete dos errores o solicita ayuda durante el entrenamiento
- **CUANDO** el plan ofrece otra representación, menor dificultad o descanso
- **ENTONCES** el apoyo permanece dentro de `practice` y no aparece una fase `reinforcement` independiente

### Requirement: Conserva la evaluación histórica y cierra de forma idempotente

El cierre SHALL conservar por separado el historial clásico y la evidencia de aventura. Solo un primer intento correcto sin ayuda en una oportunidad evaluable puede contar como autonomía; las actividades guiadas, repaso, refuerzo y práctica manipulable no SHALL contar como dominio autónomo. El avance SHALL usar al menos 3 aciertos autónomos en 4 oportunidades recientes, en dos formatos y dos ciclos distintos. El cierre SHALL conservar tablas 1–10, semántica `a×b = a grupos de b`, estrellas e historial clásicos con procedencia, desbloqueos no regresivos y ninguna tabla 11, sin aplicar los umbrales clásicos de 3/4, dos de tres rondas o siete factores como condición de aventura. Confirmar la última transición del ciclo SHALL registrar ciclo, evidencia, métricas y operaciones pendientes como máximo una vez.

#### Scenario: El cierre conserva evaluación de aventura e historial
- **DADO** un ciclo con calentamiento, entrenamiento, estiramiento, repaso y refuerzo
- **CUANDO** se completa el ciclo
- **ENTONCES** se registran por separado las oportunidades autónomas, la evidencia guiada y el historial clásico, y el avance usa el criterio de aventura sin fabricar dominio

#### Scenario: El cierre conserva la evaluación original
- **DADO** un ciclo de aventura con actividades guiadas, oportunidades autónomas y repaso
- **CUANDO** se completa el ciclo
- **ENTONCES** las oportunidades autónomas producen la evidencia de aventura, mientras la evaluación clásica permanece separada y no se mezclan repaso, refuerzo ni historial en el dominio

#### Scenario: Recargar después del cierre no duplica
- **DADO** que se confirmó la transición final del ciclo
- **CUANDO** se recupera el checkpoint entre el cierre y su renderizado
- **ENTONCES** se recuperan ciclo, evidencia, métricas y operaciones pendientes sin duplicar resultados ni cambiar desbloqueos

#### Scenario: Recargar después de la cuarta respuesta no duplica
- **DADO** que una respuesta de un ciclo clásico ya fue confirmada y su historial fue conservado
- **CUANDO** se recupera el checkpoint entre el cierre y su renderizado
- **ENTONCES** se mantiene la procedencia clásica sin duplicar ronda, estrellas, métricas ni evidencia de aventura
