# level-progression-local-persistence Specification

## Purpose

Define la progresión infantil entre las cuatro tablas del MVP y conserva de forma local los niveles abiertos y la preferencia de sonido, sin cuentas, sincronización ni servicios remotos.

## Requirements

### Requirement: Configura los diez niveles de Mundo 1

El sistema SHALL ofrecer exactamente diez niveles de Mundo 1 disponibles progresivamente, identificados por `a=1..10`, cada uno con `b=1..10`, interpretando `a×b` como `a` grupos de `b`. La tabla 1 SHALL estar disponible para un jugador nuevo; tras la tabla 10 no SHALL existir tabla 11. Los identificadores y el orden SHALL provenir del catálogo habilitado sin alterar el significado de las claves de progreso existentes.

#### Scenario: Inicio nuevo
- **GIVEN** no existe progreso válido
- **WHEN** se consulta la disponibilidad
- **THEN** solo la tabla 1 está disponible y las tablas 2–10 están bloqueadas

#### Scenario: Configuración de niveles y factores
- **GIVEN** existen las tablas disponibles de la versión ampliada
- **WHEN** se configura el contenido de cada nivel
- **THEN** corresponden a las tablas 1 a 10, sus factores van del 1 al 10 y `a×b` significa `a` grupos de `b`

#### Scenario: Tabla final
- **GIVEN** la tabla 10 está disponible
- **WHEN** termina una ronda
- **THEN** puede repetirse o practicar tablas disponibles y nunca se ofrece una tabla 11

#### Scenario: Cierre de la tabla 10
- **GIVEN** termina una ronda de la tabla 10
- **WHEN** se completa la ronda
- **THEN** se puede repetir o ir a tablas anteriores y no se ofrece una inexistente tabla 11

#### Scenario: IDs estables del catálogo
- **GIVEN** los textos visuales de un nivel cambian en una versión del catálogo
- **WHEN** se restaura el progreso local
- **THEN** la disponibilidad se resuelve por el identificador estable del nivel y no se pierde ni retrocede

### Requirement: Migra el progreso del catálogo sin retroceso

La migración SHALL asociar el progreso local existente con los identificadores estables de Mundo 1, ser idempotente y conservar historial, tablas desbloqueadas, modo invitado y repetición. Ningún cambio de textos visuales ni la presencia de mundos no habilitados SHALL reiniciar el perfil o retroceder un desbloqueo.

#### Scenario: Migración idempotente de progreso existente
- **GIVEN** existe progreso local válido de una versión anterior
- **WHEN** se abre la aplicación y después se recarga
- **THEN** se conservan los niveles desbloqueados, el historial y el modo invitado sin duplicar rondas ni retroceder disponibilidad

#### Scenario: Conserva un nivel desbloqueado por ID
- **GIVEN** el nivel catalogado de tabla 2 fue desbloqueado
- **WHEN** cambia el texto visual del nivel y se vuelve a abrir la aplicación en el mismo navegador
- **THEN** tabla 2 sigue disponible y sus requisitos no reaparecen como pendientes

#### Scenario: Continúa si la persistencia falla
- **GIVEN** `localStorage` está bloqueado, ausente o contiene datos inválidos
- **WHEN** se carga o guarda el progreso
- **THEN** la aplicación usa un estado de sesión seguro, permite jugar y no envía los datos a un servicio remoto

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

### Requirement: Permite reintentos y repetición sin penalización adicional

Cada ronda SHALL conservar como máximo cuatro estrellas, una por pregunta acertada en primer intento, incluyendo repaso. Los reintentos SHALL completar preguntas sin alterar métricas retrospectivas; fallar no SHALL bloquear ni deshacer disponibilidad. Cuando no se desbloquee la siguiente tabla, el cierre SHALL ofrecer solo repetir la tabla actual o volver a niveles, además de explicar el progreso pendiente.

#### Scenario: Estrellas de repaso
- **GIVEN** una ronda tiene tres preguntas actuales y una de repaso
- **WHEN** se aciertan inicialmente dos actuales y el repaso
- **THEN** se muestran tres estrellas y el repaso no se usa para dominio actual

#### Scenario: Reintento después de una respuesta errónea
- **GIVEN** una pregunta recibe una respuesta errónea
- **WHEN** el niño la responde de nuevo correctamente
- **THEN** el reintento no cuenta para el umbral, pero permite terminar la pregunta

#### Scenario: Repetir desde el cierre
- **GIVEN** aparece el resultado de una ronda
- **WHEN** el niño pulsa Repetir
- **THEN** comienza una nueva ronda del mismo nivel sin modificar las estrellas ni los niveles previamente guardados

#### Scenario: Cierre con 3/4 y sin siguiente tabla disponible
- **GIVEN** el niño termina con 3/4 estrellas, la tabla siguiente sigue bloqueada y no existe otra tabla disponible para avanzar
- **WHEN** se muestra el cierre
- **THEN** solo aparecen acciones disponibles, el texto invita a repetir o volver a niveles y no sugiere practicar una tabla inexistente

#### Scenario: Cierre positivo sin umbral
- **GIVEN** el niño termina una ronda con 0, 1 o 2 aciertos de primer intento
- **WHEN** se muestra el resultado
- **THEN** recibe felicitación por participar, puede repetir la ronda y no pierde ningún nivel abierto previamente

#### Scenario: Cierre del último nivel
- **GIVEN** termina el Nivel 4
- **WHEN** se completa una ronda
- **THEN** se puede repetir o ir a niveles anteriores y no se ofrece un inexistente Nivel 5

### Requirement: Persiste el progreso y el sonido solo en el navegador actual

En la primera carga, el sistema SHALL migrar idempotentemente `multiplo_progression_v1` por identidad: legacy 1→tablas 1–2, 2→1–3, 3→1–4 y 4→1–5. Sin legacy válido, solo tabla 1. SHALL preservar `multiplo_sound_enabled`, silencio y entradas válidas de `multiplo_failed_operations`, sin convertir respuestas antiguas en evidencia de dominio. El nuevo estado SHALL tener versión explícita y métricas de rondas/factores; repetir migración no duplicará métricas. Un plan generado para una sesión nueva SHALL conservar su semilla y versión junto con el plan y sus actividades; releerlo SHALL ser estable. Ante JSON corrupto, acceso restringido o cuota excedida SHALL usar memoria de sesión y avisar al adulto sin bloquear. Al recargar o volver a abrir la aplicación, un desbloqueo ya conseguido SHALL seguir disponible cuando se conserven los datos locales.

#### Scenario: Migra legacy 4
- **GIVEN** existe `multiplo_progression_v1.highestUnlockedLevel=4`
- **WHEN** se abre la versión v1.2 por primera vez
- **THEN** quedan disponibles las tablas 1–5, se conservan sonido e historial válido y una recarga mantiene la misma disponibilidad

#### Scenario: Migración idempotente
- **GIVEN** el estado v1.2 ya fue migrado
- **WHEN** se reabre la aplicación
- **THEN** no se duplican rondas/factores ni se cambia la disponibilidad

#### Scenario: Guarda progreso local y preferencia de sonido
- **GIVEN** existen niveles accesibles, un avance mínimo y una preferencia de sonido
- **WHEN** se guardan los datos del progreso
- **THEN** se almacenan en `localStorage` y no se sincronizan entre navegadores

#### Scenario: Conserva un nivel tras reabrir
- **GIVEN** el Nivel 2 fue desbloqueado
- **WHEN** se cierra y se abre la aplicación en el mismo navegador manteniendo sus datos
- **THEN** el Nivel 2 sigue disponible

#### Scenario: Continúa si la persistencia falla
- **GIVEN** `localStorage` está bloqueado, ausente o contiene datos inválidos
- **WHEN** se carga o guarda el progreso
- **THEN** la aplicación usa un estado de sesión seguro, permite jugar y no envía los datos a un servicio remoto

#### Scenario: Migra cada nivel legacy por identidad
- **GIVEN** existe `multiplo_progression_v1.highestUnlockedLevel` válido con valor 1, 2 o 3
- **WHEN** se abre la versión v1.2 por primera vez
- **THEN** quedan disponibles respectivamente las tablas 1–2, 1–3 o 1–4, sin reinterpretar respuestas antiguas como evidencia de dominio

#### Scenario: Conserva sonido y fallos legacy sin crear dominio
- **GIVEN** existen `multiplo_sound_enabled` y entradas válidas en `multiplo_failed_operations`, junto con respuestas o avance legacy
- **WHEN** se migra el progreso local
- **THEN** se conservan la preferencia de sonido, el silencio y las entradas válidas de fallos, pero ninguna respuesta antigua se convierte en ronda válida ni factor cubierto

#### Scenario: Guarda y restaura un desbloqueo completo
- **GIVEN** se han cumplido todos los requisitos mostrados y se desbloquea la tabla siguiente
- **WHEN** se recarga o se vuelve a abrir la aplicación en el mismo navegador sin borrar datos
- **THEN** la tabla desbloqueada continúa disponible y sus requisitos no reaparecen como pendientes

#### Scenario: Conserva un nivel tras reabrir
- **GIVEN** el Nivel 2 fue desbloqueado
- **WHEN** se cierra y se abre la aplicación en el mismo navegador manteniendo sus datos
- **THEN** el Nivel 2 sigue disponible

#### Scenario: Relee un plan con la misma identidad
- **GIVEN** una sesión nueva tiene un plan persistido con semilla y versión
- **WHEN** se vuelve a leer el plan con la misma configuración e historial
- **THEN** sus actividades, opciones y orden coinciden y no se modifica el progreso

### Requirement: Expone un resumen coherente de ronda y dominio

El sistema SHALL mostrar en el cierre y en la consulta de progreso dos estados legibles: estrellas ganadas en la ronda actual y dominio acumulado de la tabla. El estado de una tabla SHALL ser «en progreso» mientras falte cualquier requisito de dominio, aunque la ronda actual sea perfecta.

#### Scenario: Distingue resultado perfecto de dominio pendiente
- **GIVEN** la ronda actual tiene 4/4 aciertos iniciales y la tabla siguiente está bloqueada
- **WHEN** se renderiza el cierre
- **THEN** el jugador ve 4/4 estrellas y, por separado, el avance y los requisitos pendientes del dominio; no se muestra «tabla terminada»

#### Scenario: Declara la tabla lista al completar todos los requisitos
- **GIVEN** todos los requisitos visibles de dominio están cumplidos
- **WHEN** se renderiza el progreso
- **THEN** la tabla se muestra como completada para desbloqueo, se habilita la acción de la siguiente tabla si existe y el estado se conserva localmente

### Requirement: Presentar la selección después de la bienvenida sin alterar la progresión

La aplicación SHALL diferir la presentación visible de la selección de niveles hasta que la bienvenida haya terminado o el jugador la haya adelantado explícitamente. Una vez visible, SHALL reutilizar las reglas existentes de disponibilidad, persistencia y bloqueo: una tabla disponible inicia su partida y una tabla bloqueada no puede seleccionarse.

#### Scenario: Selection follows an explicit continue action
- **GIVEN** el jugador ha iniciado la bienvenida desde Inicio
- **WHEN** pulsa Continuar antes de que termine el audio
- **THEN** aparece la selección de niveles, la voz se cancela y la navegación no se duplica

#### Scenario: Selection follows natural completion
- **GIVEN** el jugador inició la bienvenida y no la adelantó
- **WHEN** termina la bienvenida o el audio no está disponible
- **THEN** aparece la selección de niveles sin exigir espera adicional

#### Scenario: Preserve available and blocked tables
- **GIVEN** la selección de niveles está visible
- **WHEN** el jugador intenta elegir una tabla
- **THEN** una tabla disponible inicia su partida y una tabla bloqueada sigue sin poder seleccionarse

### Requirement: Aísla la práctica del progreso local y de los desbloqueos

La persistencia SHALL conservar el estado de la práctica solo como estado efímero o evidencia separada no evaluable; entrar, ajustar, comprobar, reiniciar o abandonar la práctica no SHALL escribir estrellas, rondas calificadas, factores de dominio, tablas abiertas ni desbloqueos. Los desbloqueos existentes SHALL ser no regresivos.

#### Scenario: Practicar no desbloquea una tabla
- **GIVEN** la tabla siguiente está bloqueada y el jugador aún no cumple sus requisitos
- **WHEN** completa varias construcciones correctas en la práctica
- **THEN** la tabla sigue bloqueada y el progreso muestra únicamente la evidencia evaluable existente

#### Scenario: Practicar no revoca un desbloqueo
- **GIVEN** una tabla ya está desbloqueada
- **WHEN** el jugador abandona o reinicia una práctica con errores
- **THEN** la tabla permanece desbloqueada y las estrellas y requisitos previos no retroceden

### Requirement: La QA verifica aislamiento, reset contractual y migración de progreso
La QA SHALL ejercitar dos perfiles locales sintéticos, sus cambios o reinicios permitidos por el contrato vigente y la migración de progreso, verificando que no se mezclan progreso, preferencias ni desbloqueos.

#### Scenario: Aislar dos perfiles locales
- **DADO** dos perfiles locales sintéticos con progreso y preferencias distintas
- **CUANDO** alternan o reinician sus datos según el contrato vigente
- **ENTONCES** cada perfil conserva únicamente su progreso y preferencias, sin mezclar ni retroceder desbloqueos
