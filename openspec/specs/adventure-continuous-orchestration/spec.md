# adventure-continuous-orchestration Specification

## Purpose

Define la aventura continua de Múltiplo como una secuencia infantil reproducible, adaptable y recuperable, conservando las reglas matemáticas y la separación entre evidencia educativa, historial clásico y recompensas lúdicas.

## Requirements

### Requirement: La ruta principal ejecuta un ciclo de aventura comprensible

La acción primaria `Jugar` o `Continuar` SHALL iniciar o recuperar un ciclo compuesto por calentamiento, entrenamiento y estiramiento. El calentamiento SHALL recuperar conocimientos previos o realizar un conteo inicial; el entrenamiento SHALL cubrir descubrimiento, práctica, refuerzo y un reto contextual elegible; el estiramiento SHALL consolidar de otra forma y cerrar positivamente. La interfaz infantil SHALL ocultar catálogo obligatorio, menú de prácticas/retos, tres pantallas administrativas y contador fijo. La entrada adulta SHALL permanecer detrás de una acción explícita y no SHALL mezclarse con el recorrido infantil ni ser necesaria para comenzar.

#### Scenario: Niño invitado recorre las tres fases
- **DADO** un niño invitado que juega sin cuenta obligatoria
- **CUANDO** pulsa `Jugar`
- **ENTONCES** recorre calentamiento, entrenamiento y estiramiento con transiciones guiadas por Múltiplo, sin mostrar un catálogo como ruta principal

#### Scenario: El ciclo ofrece cierre sin impedir continuar
- **DADO** un ciclo que termina sus actividades configuradas
- **CUANDO** el niño llega al estiramiento
- **ENTONCES** recibe un cierre positivo y natural, puede continuar jugando y no queda bloqueado por el cierre

#### Scenario: La entrada infantil no exige controles adultos
- **DADO** un invitado que abre Inicio en una pantalla de 360 px
- **CUANDO** activa la acción primaria `Jugar` o `Continuar`
- **ENTONCES** entra al juego sin cuenta y sin tener que tocar la entrada adulta ni controles de cuenta, sincronización u opciones

### Requirement: El ciclo respeta duración y composición adaptables

Cada ciclo SHALL tener una duración orientativa de 5–10 minutos sin cronómetro ni límite. La configuración inicial SHALL contener 1–3 actividades de calentamiento, 3–7 de entrenamiento y 1–3 de estiramiento, por lo que cada plan nuevo SHALL tener entre 5 y 13 actividades. La adaptación SHALL permanecer dentro de esos rangos y una interrupción SHALL conservar el ciclo válido para recuperación.

#### Scenario: La adaptación permanece en los rangos
- **DADO** un perfil con evidencia de dificultad o progreso autónomo
- **CUANDO** se construye el siguiente ciclo
- **ENTONCES** cada fase conserva sus límites configurados y el plan no añade un cronómetro ni una condición de tiempo

#### Scenario: Una interrupción no invalida el ciclo
- **DADO** un ciclo interrumpido en cualquiera de sus fases
- **CUANDO** el niño recarga la aplicación
- **ENTONCES** puede recuperar el mismo ciclo desde el último estado confirmado

### Requirement: Los retos contextuales emergen y son omitibles

Un reto contextual o minijuego SHALL aparecer únicamente como una oportunidad dentro del flujo de entrenamiento, sin exigir buscar un catálogo y sin ser obligatorio en cada ciclo. El niño SHALL poder omitirlo sin penalidad y volver al mismo contexto de aprendizaje.

#### Scenario: Omite un reto sin perder el contexto
- **DADO** un reto contextual presentado durante el entrenamiento
- **CUANDO** el niño elige omitirlo
- **ENTONCES** vuelve a la actividad o transición que lo presentó, sin pérdida, castigo, menú ni cambio artificial de dominio

### Requirement: La selección de actividades es determinista y variada

La selección SHALL depender de semilla, versión, fase, objetivo, historial y evidencia. SHALL excluir actividades no habilitadas, evitar repetición consecutiva de plantilla o mecánica cuando exista alternativa y no repetir una instancia exacta dentro del ciclo salvo refuerzo explícito. Para un plan nuevo, toda actividad evaluable SHALL generar un payload cuyo objetivo matemático coincida con el objetivo habilitado: en multiplicación la tabla activa SHALL ser el factor dirigido; en agrupaciones y sumas repetidas SHALL aparecer como número de grupos o tamaño según la consigna; en series o patrones vinculados SHALL determinar el paso; y en asociación SHALL determinar el par relacionado. Una actividad de repaso que no comparte el objetivo habilitado SHALL permanecer identificada como repaso y no SHALL contribuir a la práctica ni al dominio de ese objetivo. La misma entrada SHALL producir el mismo plan.

#### Scenario: Reproduce un plan
- **DADO** un perfil, semilla, versión, fase, objetivo, historial y evidencia concretos
- **CUANDO** se genera dos veces el plan
- **ENTONCES** las actividades, razones de selección y apoyos son iguales y quedan trazables a esos datos

#### Scenario: Evita repeticiones innecesarias
- **DADO** que existen dos plantillas o mecánicas habilitadas para la fase
- **CUANDO** se seleccionan actividades consecutivas
- **ENTONCES** no se repite la plantilla o mecánica anterior ni una instancia exacta dentro del ciclo, salvo que el refuerzo lo justifique explícitamente

#### Scenario: Cada actividad nueva respeta la tabla habilitada
- **DADO** 100 semillas para la tabla 2 y otras 100 semillas para la tabla 5
- **CUANDO** se generan planes nuevos con actividades evaluables
- **ENTONCES** cada actividad de multiplicación usa la tabla activa como factor dirigido, cada representación de grupos/sumas la expresa como grupos o tamaño, cada serie/patrón vinculado usa un paso derivado de ella y cada asociación deriva su par del mismo objetivo; ningún caso control con ambos factores fuera de la tabla se acepta como práctica de ese objetivo

#### Scenario: Un repaso ajeno no acredita el objetivo actual
- **DADO** un plan nuevo de tabla 5 que contiene una oportunidad de repaso de otra tabla
- **CUANDO** se registra el resultado del repaso
- **ENTONCES** conserva su procedencia de repaso y no suma evidencia autónoma ni práctica acreditable para tabla 5

### Requirement: El plan mezcla objetivos y prioriza repaso espaciado

La generación SHALL priorizar dificultades y evidencia antigua cuando exista oportunidad de repaso espaciado, mezclar objetivos actuales y anteriores y permitir anticipación segura sin salir de prerrequisitos habilitados. Dos perfiles con el mismo objetivo pero distinta evidencia SHALL poder recibir selección o apoyo diferente. La mezcla SHALL conservar el objetivo de cada actividad en sus metadatos y SHALL impedir que un repaso de objetivo distinto sea contado como práctica del objetivo habilitado.

#### Scenario: Prioriza una dificultad antigua
- **DADO** un perfil con una dificultad registrada y evidencia antigua del mismo objetivo
- **CUANDO** se genera un ciclo elegible
- **ENTONCES** el plan asigna una oportunidad de repaso antes de consumir variedad equivalente sin necesidad de repetir una instancia exacta

#### Scenario: Perfiles con igual objetivo difieren por evidencia
- **DADO** dos perfiles sintéticos con el mismo objetivo y evidencias distintas
- **CUANDO** se generan sus ciclos con semillas distintas o historial propio
- **ENTONCES** difieren en actividades, representación o apoyo de acuerdo con sus evidencias, sin mezclar datos entre perfiles

#### Scenario: El objetivo queda separado del repaso
- **DADO** un ciclo con actividades del objetivo actual y de un objetivo anterior
- **CUANDO** se actualiza la evidencia del ciclo
- **ENTONCES** solo las actividades evaluables que comparten el objetivo actual pueden acreditar práctica o dominio de ese objetivo, y el repaso queda separado

### Requirement: La adaptación responde a errores y aciertos autónomos sin penalidad

Después de dos errores consecutivos o una solicitud de ayuda, el siguiente paso SHALL ofrecer otra representación, menor dificultad o descanso, sin castigo. Después de dos aciertos autónomos consecutivos y prerrequisitos satisfechos, el plan MAY subir un grado. El sistema SHALL NOT inferir capacidad por velocidad, motor, audio o falta de respuesta.

#### Scenario: Apoyo tras errores consecutivos
- **DADO** un niño que comete dos errores consecutivos o solicita ayuda
- **CUANDO** continúa el ciclo
- **ENTONCES** recibe otra representación, menor dificultad o descanso, y no pierde estrellas, desbloqueos ni acceso

#### Scenario: Progresión por aciertos autónomos
- **DADO** un niño con dos aciertos autónomos consecutivos y prerrequisitos satisfechos
- **CUANDO** continúa
- **ENTONCES** puede subir un grado por evidencia de respuesta autónoma, sin usar duración, audio, motor o ausencia de respuesta como señal

### Requirement: La evidencia distingue apoyo, autonomía, historial y dominio

Cada resultado de una actividad de objetivo y factor SHALL conservar tipo de primer intento, ayudas, representación, resultado y fecha local. El registrador SHALL recibir el resultado únicamente cuando el niño envía una respuesta real, junto con el identificador de ciclo, actividad, objetivo e intento. La práctica guiada SHALL quedar diferenciada de dominio autónomo. Un reintento SHALL conservar el resultado del primer intento y no SHALL reclasificarlo como acierto inicial. La misma acción de envío no SHALL crear registros duplicados aunque se emita dos veces. El avance por defecto SHALL requerir al menos 3 aciertos autónomos en 4 oportunidades recientes, en dos formatos y dos ciclos distintos. Si no se alcanza, SHALL alternar o reforzar y permitir explorar objetivos elegibles sin declarar dominio; SHALL NOT retirar desbloqueos, bloquear indefinidamente ni certificar aprendizaje escolar.

#### Scenario: La ayuda no se convierte en dominio
- **DADO** un primer intento incorrecto seguido de una respuesta correcta con pista o representación guiada
- **CUANDO** se registra la actividad
- **ENTONCES** se conserva el primer intento y la ayuda, pero no se contabiliza como acierto autónomo de dominio

#### Scenario: Se alcanza el umbral en formatos y ciclos distintos
- **DADO** un objetivo con cuatro oportunidades recientes, tres aciertos autónomos, dos formatos y dos ciclos distintos
- **CUANDO** se evalúa el avance
- **ENTONCES** el objetivo puede avanzar sin retirar desbloqueos previos ni convertir estrellas en evidencia educativa

#### Scenario: El envío registra el contexto y el resultado real
- **DADO** un producto obligatorio con ciclo, actividad, objetivo y una respuesta enviada por el niño
- **CUANDO** el niño falla y después acierta en el segundo intento
- **ENTONCES** se conservan dos resultados con sus intentos, el primero queda como fallo y el segundo como acierto, sin marcar el primer intento como acierto

#### Scenario: Una doble acción no duplica el mismo registro
- **DADO** una respuesta real cuyo envío ya produjo un registro de evidencia
- **CUANDO** la misma acción de envío se procesa nuevamente
- **ENTONCES** permanece un único registro para ese intento y no se crea un segundo resultado equivalente

#### Scenario: Navegar u omitir no registra un acierto
- **DADO** un ejercicio resuelto o un reto omitido
- **CUANDO** el niño pulsa `Continuar`, omite o abre una vista sin enviar una respuesta nueva
- **ENTONCES** no se agrega evidencia de acierto ni se duplica un intento existente

### Requirement: Se conservan reglas matemáticas e historias compatibles

La aventura SHALL conservar la semántica dirigida `a×b = a grupos de b`, factores y tablas 1–10, ausencia de tabla 11, reintentos ilimitados y ayuda sin presión. El historial clásico SHALL conservarse con su procedencia y las estrellas SHALL permanecer separadas de evidencia y acceso educativo. La ruta de aventura SHALL sustituir las reglas históricas de una demostración más cuatro preguntas, umbral 3/4, dos de tres rondas, siete factores, estrellas 0–4 por ronda y práctica aislada, sin fabricar registros ni migrar estrellas a dominio.

#### Scenario: No aparece tabla 11
- **DADO** un perfil migrado con progreso hasta tabla 10
- **CUANDO** genera o completa un ciclo
- **ENTONCES** conserva sus desbloqueos, no fabrica evidencia y no presenta tabla 11

#### Scenario: La estrella no declara dominio
- **DADO** un ciclo con estrellas lúdicas y evidencia educativa separada
- **CUANDO** se consulta el progreso
- **ENTONCES** las estrellas permanecen como recompensa independiente y no alteran dominio, acceso educativo ni primer intento

### Requirement: La continuidad es local, aislada e idempotente

El ciclo SHALL guardar un checkpoint versionado con ID de ciclo, actividad, semilla, fase, estado, evidencia y operaciones pendientes después de cada transición confirmada y antes de ocultar/cerrar cuando sea posible. La recarga SHALL reanudar exactamente lo confirmado sin duplicar evidencia. Los datos de invitado y perfiles autorizados SHALL permanecer aislados. Si el almacenamiento falla, el juego SHALL continuar en memoria con aviso honesto y sin prometer persistencia.

#### Scenario: Recarga en cualquier fase no duplica evidencia
- **DADO** un ciclo con checkpoint válido y una actividad ya confirmada
- **CUANDO** se recarga y se confirma nuevamente la transición
- **ENTONCES** se recupera el mismo ciclo y la actividad o evidencia aparece una sola vez

#### Scenario: Storage no disponible
- **DADO** que el almacenamiento local está bloqueado o agotado
- **CUANDO** el niño continúa la aventura
- **ENTONCES** el juego permanece utilizable en memoria, muestra un aviso honesto y no mezcla el estado con otro perfil

### Requirement: La experiencia usa idiomas y audio existentes sin producir recursos

Las nuevas consignas, ayudas, accesibilidad, controles, estados de error, acierto, pistas, abandono y cierre infantil de Aventura SHALL resolverse mediante el catálogo i18n existente en `es-419`, `pt-BR` y `en-US`. Cuando una transición use audio, SHALL referenciar el ID canónico y archivo aprobado existente; si falla la reproducción, SHALL conservar texto equivalente y continuidad. Este Change SHALL NOT sintetizar, transcribir, regenerar ni auditar nuevamente el lote aprobado de audio, ni traducir opciones adultas o el resto del portal.

#### Scenario: Falta un clip concreto
- **DADO** un evento con ID canónico cuyo archivo no descarga o no reproduce
- **CUANDO** ocurre la transición
- **ENTONCES** se registra únicamente URL, ID, locale y error específico, se muestra texto equivalente y el juego continúa

#### Scenario: El catálogo español cubre una nueva clave
- **DADO** una nueva consigna o ayuda del ciclo
- **CUANDO** se valida el catálogo editorial local
- **ENTONCES** existe texto y alternativa de accesibilidad en español, ninguna clave depende de una producción de audio nueva y la cobertura trilingüe queda fuera de este Change

#### Scenario: Cobertura trilingüe infantil de Aventura sin producción de audio
- **DADO** un recorrido infantil de Aventura en `es-419`, `pt-BR` o `en-US`
- **CUANDO** se muestran fases, consignas, controles, error, acierto, pistas, abandono y final
- **ENTONCES** todos los textos visibles y accesibles se resuelven en el locale activo desde el catálogo existente y el juego continúa funcional sin producir ni exigir audio nuevo

### Requirement: La validación del Change es local y no despliega

La implementación SHALL verificarse con pruebas unitarias, integración y E2E en navegador local, datos sintéticos, semillas, trazas y red externa bloqueada. SHALL cubrir recorrido invitado, variedad, repaso, omisión, recuperación, almacenamiento fallido, perfiles aislados, teclado/toque, responsive y fallback de audio. No SHALL navegar URLs públicas, llamar la API real, activar tratamiento real de datos infantiles, modificar infraestructura ni desplegar.

#### Scenario: E2E local observa el recorrido completo
- **DADO** un servidor local y perfiles sintéticos de principiante, dificultad y progreso autónomo
- **CUANDO** el executor configurado ejecuta las comprobaciones de navegador
- **ENTONCES** observa inicio, tres fases, reto omitible, cierre, recarga y ausencia de solicitudes externas, registrando resultado reproducible

### Requirement: La primera actividad de calentamiento exige una respuesta correcta

En un plan nuevo de aventura, la actividad de índice `0` de fase `warming` SHALL usar la plantilla `multiplicacion-template-1` para resolver el producto de la tabla activa por un segundo factor determinista entre 1 y 10. La actividad SHALL presentar tres opciones numéricas distintas entre 1 y 100, exactamente una correcta, y SHALL conservar operación, opciones y orden mientras el niño reintenta. `Continuar` SHALL estar deshabilitado hasta el acierto; un intento incorrecto SHALL mantener el índice, la actividad y sus opciones; un acierto SHALL habilitar un solo avance al siguiente índice del mismo plan. Esta regla SHALL aplicar únicamente a planes nuevos y no SHALL reclasificar ni alterar sesiones guardadas cuyo índice 0 use otra plantilla.

#### Scenario: Invitado ve el primer ejercicio bloqueado
- **DADO** un invitado sin sesión previa con una aventura nueva de tabla 2
- **CUANDO** entra por Inicio, pulsa `Jugar` y abre Aventura
- **ENTONCES** ve la fase Calentamiento, una operación de la tabla 2, tres opciones distintas con una sola solución, `Continuar` deshabilitado y sin `Omitir` para esa actividad

#### Scenario: Error conserva el ejercicio
- **DADO** el primer ejercicio aún no resuelto
- **CUANDO** el niño intenta continuar y luego elige una opción incorrecta
- **ENTONCES** el índice no cambia, la operación y las opciones permanecen, se anuncia un reintento sin revelar la solución, y `Continuar` sigue deshabilitado sin cambiar estrellas

#### Scenario: Acierto permite un único avance
- **DADO** el mismo ejercicio después de un error
- **CUANDO** el niño elige la opción correcta, intenta responder otra vez y pulsa `Continuar`
- **ENTONCES** se anuncia confirmación, las respuestas quedan bloqueadas, el plan avanza una sola vez al siguiente índice y el feedback anterior no aparece en la nueva actividad

### Requirement: Los planes previos conservan su payload

La recuperación de una sesión o plan ya guardado SHALL respetar su índice, plantilla y payload originales. El nuevo límite de objetivo SHALL aplicarse únicamente al crear planes nuevos y SHALL NOT migrar, reescribir, reclasificar ni recalcular una actividad histórica de versión 2.

#### Scenario: Reanudar una actividad histórica
- **DADO** un plan guardado cuyo índice 0 usa una plantilla distinta de `multiplicacion-template-1`
- **CUANDO** se reanuda el plan
- **ENTONCES** se presenta su actividad y payload originales sin aplicar la regla del ejercicio nuevo

#### Scenario: Recuperar un plan v2 conserva la selección anterior
- **DADO** una sesión persistida de versión 2 con actividades cuyos factores no cumplen la nueva regla B08
- **CUANDO** se recupera la sesión
- **ENTONCES** conserva su plan original, su versión, sus actividades y su estado; la selección limitada al objetivo solo se usa para planes nuevos

### Requirement: Las actividades obligatorias de producto bloquean el avance en cualquier fase

Una actividad obligatoria de un plan nuevo SHALL aplicar la mecánica de producto cuando su payload identifica la plantilla de multiplicación habilitada, aunque su fase sea `warming`, `training` o `closing` y aunque no ocupe el índice 0. La actividad SHALL conservar su ejercicio durante los reintentos; un fallo SHALL mantener el índice y un acierto SHALL ser condición para avanzar. Cada respuesta enviada SHALL registrar el resultado real con ciclo, actividad, objetivo e intento, sin cambiar el resultado ya registrado del primer intento. Al cambiar de actividad, el feedback de la actividad anterior SHALL reiniciarse. `Continuar`, omitir o abrir una vista sin envío SHALL NOT registrar una respuesta ni duplicar evidencia. Este mismo contrato SHALL aplicarse a toda actividad obligatoria conectada en las tres fases, cualquiera que sea su familia, usando su validador vigente. Una actividad obligatoria desconocida, incompleta o no soportada SHALL ofrecer una salida segura sin marcarse completada, avanzar el índice ni registrar aprendizaje.

#### Scenario: Producto obligatorio en Entrenamiento

- **DADO** un plan nuevo con una actividad obligatoria de producto en Entrenamiento
- **CUANDO** el niño selecciona una opción incorrecta y después la correcta
- **ENTONCES** la actividad y sus opciones permanecen tras el fallo, solo el acierto habilita `Continuar` y la aventura avanza una sola vez al siguiente índice

#### Scenario: Producto obligatorio en Cierre limpia el feedback

- **DADO** un plan nuevo con una actividad obligatoria de producto en Cierre
- **CUANDO** el niño falla, reintenta, acierta y cambia a la siguiente actividad
- **ENTONCES** conserva el ejercicio hasta acertar y la nueva actividad no muestra el feedback de error ni de acierto anterior

#### Scenario: El bloqueo no reclasifica un plan histórico

- **DADO** un plan guardado cuyo payload de actividad no corresponde a la plantilla de producto habilitada
- **CUANDO** se reanuda esa actividad en cualquier fase
- **ENTONCES** conserva su tratamiento, índice y payload originales sin aplicar el adaptador de multiplicación

#### Scenario: El segundo intento conserva el primer resultado
- **DADO** una actividad obligatoria de producto en cualquier fase del ciclo
- **CUANDO** el niño falla, vuelve a enviar una respuesta y acierta
- **ENTONCES** el registrador conserva el fallo como primer intento y el acierto como segundo intento, y el acierto no modifica el resultado del primero

#### Scenario: Continuar no fabrica evidencia
- **DADO** un ejercicio ya resuelto o un reto omitido en el ciclo actual
- **CUANDO** el niño pulsa `Continuar` o la acción de omitir se confirma
- **ENTONCES** el ciclo avanza como corresponda sin agregar evidencia de acierto ni duplicar la respuesta anterior

#### Scenario: Una actividad obligatoria desconocida ofrece salida segura
- **DADO** una actividad marcada como obligatoria cuyo tipo, plantilla o payload no está disponible para la aventura
- **CUANDO** el niño intenta continuar o elige salir de esa actividad
- **ENTONCES** el sistema conserva índice, evidencia y progreso, ofrece salir o volver a un contexto seguro y no simula una respuesta ni marca la actividad como completada

#### Scenario: Todas las fases exigen respuesta válida
- **DADO** una actividad obligatoria conectada en `warming`, `training` o `closing`
- **CUANDO** el niño intenta avanzar sin resolverla o después de un error
- **ENTONCES** la fase, el índice y la evidencia no cambian; tras una respuesta válida se permite exactamente un avance y no se duplica al repetir la acción

#### Scenario: Solo un reto opcional puede omitirse
- **DADO** un reto explícitamente opcional dentro del ciclo y una actividad obligatoria pendiente
- **CUANDO** el niño omite el reto y luego intenta omitir la actividad obligatoria
- **ENTONCES** el reto continúa sin penalización y conserva el contexto, mientras la actividad obligatoria no se marca completada ni permite avanzar por omisión

### Requirement: Aventura presenta la tarjeta de agrupaciones dentro del entrenamiento

El plan determinista de Aventura SHALL representar la agrupación seleccionada como una actividad obligatoria dentro de la secuencia y la interfaz infantil SHALL exigir su resolución antes de avanzar. La agrupación no SHALL presentarse como práctica opcional ni SHALL poder omitirse desde Aventura; solo una actividad marcada como reto opcional admite omisión.

#### Scenario: Entrada normal y omisión de la tarjeta
- **DADO** un niño invitado que inicia Aventura mediante `Jugar` o `Continuar`
- **CUANDO** el plan selecciona la actividad de agrupaciones y el niño intenta omitirla
- **ENTONCES** la tarjeta aparece dentro del entrenamiento, permanece obligatoria y el ciclo no continúa por omisión

#### Scenario: Completa y vuelve al mismo ciclo
- **DADO** un ciclo de Aventura con la tarjeta de agrupaciones seleccionada
- **CUANDO** el niño completa una de sus tres variantes
- **ENTONCES** la actividad registra su tipo/procedencia, vuelve al ciclo actual y no añade dominio, estrella ni desbloqueo evaluable

#### Scenario: La variante de sumas conserva la acción del niño
- **DADO** un ciclo que presenta `4 + □ + 4` para tres grupos de cuatro
- **CUANDO** el niño elige `3` y después `4` mediante los controles visibles
- **ENTONCES** el primer intento incorrecto se rechaza, la tarjeta conserva su variante y solo la elección `4` permite completar y volver al mismo ciclo

### Requirement: El plan integra agrupaciones obligatorias y retos opcionales

El plan determinista de Aventura SHALL representar las agrupaciones seleccionadas como actividades obligatorias en su posición planificada y los retos seleccionados como oportunidades opcionales dentro de calentamiento, actividad central o cierre según corresponda. La interfaz infantil SHALL ofrecer el recorrido desde Inicio sin un menú de modos independientes; solo la actividad marcada como reto SHALL admitir omisión.

#### Scenario: Ejecuta agrupación obligatoria y ofrece reto omitible

- **DADO** un plan determinista con una agrupación obligatoria y un reto opcional
- **CUANDO** el niño entra por Inicio y recorre Aventura
- **ENTONCES** la agrupación aparece en su momento y no permite avanzar sin resolverla, el reto aparece como oportunidad omitible y el recorrido conserva calentamiento, actividad central y cierre

#### Scenario: Omite solo el reto sin alterar el progreso

- **DADO** el reto opcional visible dentro del plan
- **CUANDO** el niño pulsa `Omitir`
- **ENTONCES** vuelve al contexto previsto sin puntaje, penalidad, pérdida de progreso, cambio de dominio, bloqueo ni requisito adicional

### Requirement: La ruta infantil no expone el catálogo sustituido

La entrada normal infantil SHALL dirigir a Aventura y no SHALL mostrar un enlace directo al catálogo anterior de prácticas, retos o modos. Las entradas adultas autorizadas y sus capacidades de administración SHALL permanecer disponibles y sin cambios. La superficie adulta SHALL poder cerrarse o volver a Inicio sin incorporar sus controles al área de juego.

#### Scenario: La inspección de Inicio no muestra acceso infantil directo

- **DADO** un recorrido infantil normal sin sesión adulta
- **CUANDO** el niño inspecciona las entradas visibles desde Inicio y Aventura
- **ENTONCES** no encuentra un enlace infantil directo al catálogo anterior y puede iniciar el plan únicamente desde la ruta de Aventura

#### Scenario: El acceso adulto previsto permanece disponible

- **DADO** un adulto en su área autorizada
- **CUANDO** inspecciona sus entradas de administración
- **ENTONCES** conserva los accesos adultos previstos y el cambio de navegación infantil no elimina ni redirige sus capacidades

#### Scenario: Volver desde adultos devuelve el foco a Inicio
- **DADO** un adulto que abre Opciones para adultos desde Inicio mediante teclado o activación directa
- **CUANDO** vuelve a Inicio
- **ENTONCES** retorna al punto de partida con foco visible en la entrada adulta correspondiente y los controles adultos no aparecen mezclados con el juego

### Requirement: Aventura presenta las tres variantes de Patrones en su contexto

La ruta normal de Aventura SHALL poder presentar reconocer la regla, continuar el patrón y completar un hueco interior como actividades de la familia Patrones. La tarjeta SHALL conservar la variante y su representación durante los reintentos, volver al mismo ciclo al completar u omitir según la política existente y mantener el resultado fuera de estrellas, dominio y desbloqueos evaluables.

#### Scenario: El niño reconoce la variante presentada
- **DADO** un niño invitado que entra a Aventura mediante `Jugar` o `Continuar`
- **CUANDO** el ciclo selecciona una actividad de Patrones
- **ENTONCES** la tarjeta identifica si debe reconocer la regla, continuar la secuencia o completar el hueco interior, sin abrir un catálogo infantil obligatorio

#### Scenario: La actividad conserva su posición y vuelve al ciclo
- **DADO** una actividad de completar con un hueco interior o de continuar con hueco final
- **CUANDO** el niño falla y después acierta mediante los controles visibles
- **ENTONCES** la tarjeta conserva su posición durante el fallo, avanza una sola vez al completar y el ciclo mantiene el resultado como práctica contextual no evaluable

### Requirement: Aventura presenta Memoria/asociación como actividad contextual completables

La ruta normal de Aventura SHALL poder presentar la actividad B06 como una tarjeta contextual con una relación explícita, grado determinista y cantidad de pares visible sin revelar sus equivalencias. La tarjeta SHALL conservar el ciclo y permanecer fuera de la evaluación clásica, dominio, estrellas y desbloqueos.

#### Scenario: El niño entra desde la ruta normal
- **DADO** un invitado que inicia o continúa una aventura con una actividad B06 seleccionada
- **CUANDO** llega a la tarjeta de Memoria/asociación
- **ENTONCES** ve la relación y el grado en texto, puede comenzar con tarjetas ocultas y la actividad no aparece como una quinta pregunta evaluable

### Requirement: El avance de B06 requiere completar todos los pares

La transición posterior a la tarjeta SHALL permanecer bloqueada mientras exista algún par sin resolver. Un intento incompatible SHALL conservar el índice y permitir seguir jugando; completar el último par SHALL habilitar un único avance y limpiar el feedback anterior al cambiar de actividad.

#### Scenario: El intento incorrecto no permite avanzar
- **DADO** una tarjeta B06 con un par incompatible revelado y otro par pendiente
- **CUANDO** el niño confirma el intento incompatible y trata de continuar
- **ENTONCES** el índice no cambia, las tarjetas vuelven a estar disponibles y el control de avance permanece bloqueado

#### Scenario: Todos los pares permiten un solo avance
- **DADO** una tarjeta B06 cuyo último par compatible acaba de confirmarse
- **CUANDO** el niño pulsa Continuar una vez y vuelve a pulsarlo
- **ENTONCES** la aventura avanza una sola vez a la siguiente actividad, sin repetir el feedback de B06 ni registrar dominio o estrellas por la práctica

### Requirement: La ayuda de una actividad obligatoria sigue una secuencia voluntaria sin castigo

Tras dos errores consecutivos del mismo ejercicio obligatorio de Aventura, el flujo SHALL ofrecer una pista voluntaria que conserve el objetivo, la actividad y la recompensa previa, y que no revele directamente la respuesta. Si el niño usa esa pista y vuelve a fallar el mismo ejercicio, el flujo SHALL ofrecer una alternativa voluntaria más fácil del mismo objetivo. La alternativa SHALL conservar la procedencia asistida, no bajar el nivel persistente, no quitar estrellas ni desbloqueos, no iniciar un cronómetro y no registrar dominio autónomo. El contador de errores SHALL reiniciarse al cambiar de ejercicio.

#### Scenario: Dos errores ofrecen una pista que no revela la respuesta
- **DADO** un ejercicio obligatorio de Aventura que conserva su objetivo y aún no tiene una pista usada
- **CUANDO** el niño envía dos respuestas incorrectas consecutivas y elige ver la pista
- **ENTONCES** aparece una ayuda voluntaria que orienta la representación sin mostrar directamente la respuesta, la actividad y el objetivo permanecen iguales y no se pierde recompensa previa

#### Scenario: Fallar después de la pista ofrece una alternativa más fácil
- **DADO** el mismo ejercicio después de que el niño eligió ver la pista
- **CUANDO** vuelve a responder incorrectamente
- **ENTONCES** puede elegir una representación más fácil del mismo objetivo, sin perder estrellas, desbloqueos ni recompensa previa, y el intento asistido queda fuera del dominio autónomo

#### Scenario: Rechazar la ayuda conserva el control del niño
- **DADO** que la pista o la alternativa más fácil están disponibles
- **CUANDO** el niño decide continuar con el ejercicio o rechazar la oferta
- **ENTONCES** la aventura no castiga, no fuerza el cambio, no añade cronómetro y conserva el estado del ejercicio para seguir jugando

#### Scenario: Cambiar de ejercicio reinicia la secuencia
- **DADO** un ejercicio que acumuló errores o recibió una ayuda
- **CUANDO** el niño avanza legítimamente a otro ejercicio obligatorio
- **ENTONCES** el nuevo ejercicio comienza sin heredar el contador de errores, la pista usada ni la oferta de alternativa del ejercicio anterior

### Requirement: La UI infantil de Aventura preserva plan e intentos al cambiar de idioma

Cuando el niño o usuario cambia de idioma en medio de un ciclo de Aventura, la orquestación SHALL conservar el plan determinista (`cycleId`, actividades, semilla), la fase, el índice actual, la evidencia acumulada y los intentos/selecciones de la actividad en curso, actualizando de inmediato los textos visibles y accesibles al nuevo locale.

#### Scenario: Conserva plan e intentos al cambiar de idioma en Aventura
- **DADO** una actividad de Aventura en curso con al menos un intento o interacción registrada
- **CUANDO** se selecciona otro locale autorizado y se continúa resolviendo la actividad
- **ENTONCES** el identificador de ciclo, la posición en el plan, el progreso y los intentos permanecen iguales y los textos de la actividad, ayudas y controles reflejan el nuevo idioma sin reiniciar el ciclo

### Requirement: La bienvenida completa una transición idempotente y acotada

La bienvenida SHALL aceptar una única continuación por ciclo de entrada y SHALL completar la preparación de la primera actividad sin esperar indefinidamente a ningún recurso auxiliar. Las activaciones concurrentes o repetidas SHALL ignorarse después de confirmar la transición, sin duplicar el ciclo, la actividad ni la evidencia.

#### Scenario: Continuar una vez muestra actividad y controles
- **DADO** una bienvenida activa para un plan nuevo desde cualquiera de las dos entradas infantiles
- **CUANDO** el niño pulsa `Continuar` una vez
- **ENTONCES** la vista resultante contiene la primera actividad interactiva, su consigna y sus controles, y el ciclo conserva el plan asignado

#### Scenario: Doble activación no duplica la transición
- **DADO** una bienvenida lista y una acción de continuación que inicia la transición
- **CUANDO** llegan dos activaciones de `Continuar` antes de que termine el render de la actividad
- **ENTONCES** se presenta una sola primera actividad, con un solo avance confirmado y sin registro duplicado

### Requirement: La entrada no depende de la finalización de la narración

La transición de bienvenida SHALL continuar cuando la narración aprobada esté disponible, tarde, sea rechazada por el navegador o falle. El texto equivalente y la actividad SHALL permanecer utilizables, sin espera indefinida ni reintentos agresivos.

#### Scenario: Narración disponible no retrasa el juego
- **DADO** una bienvenida cuya narración aprobada puede reproducirse
- **CUANDO** el niño pulsa `Continuar`
- **ENTONCES** la primera actividad aparece sin esperar a que termine el audio

#### Scenario: Narración fallida conserva la continuidad
- **DADO** una bienvenida cuyo audio está ausente, demorado o rechaza la reproducción
- **CUANDO** el niño pulsa `Continuar`
- **ENTONCES** el texto de bienvenida y la primera actividad siguen disponibles y no se realizan reintentos automáticos agresivos

### Requirement: Escena reutilizable de la Tabla del 1 en Aventura

Cuando el jugador recorre la **Tabla del 1** dentro de la experiencia de Aventura existente, el sistema SHALL presentar una escena visual reutilizable compuesta por cuatro momentos secuenciales (`repartir`, `seleccionar`, `conectar` y `cierre`), conservando el inicio directo por Aventura infantil, la identidad global vigente, el funcionamiento sin audio y el guardado automático local por fase, escena y selección o piezas colocadas.

#### Scenario: Calentamiento de repartir una pieza por canasta
- **GIVEN** un jugador en Aventura con la escena inicial de la Tabla del 1 (`3` canastas visibles) y sonido apagado
- **WHEN** Fola demuestra colocando la primera manzana y el jugador coloca una manzana en cada canasta restante mediante arrastre, toque o teclado
- **THEN** cada canasta llena rechaza una pieza adicional destacando una canasta disponible, un arrastre cancelado devuelve la manzana sin penalización y al completar las `3` canastas se anima el conteo mostrando `3 × 1 = 3` sin exigir botón «Comprobar»

#### Scenario: Un error en seleccionar no permite avanzar y se corrige sin reiniciar
- **GIVEN** un jugador en Aventura móvil con sonido apagado en la fase de seleccionar con `5` canastas vacías y `8` manzanas disponibles
- **WHEN** selecciona `4` o `6` manzanas y confirma con la acción única «Listo»
- **THEN** permanece en seleccionar conservando su selección, ve una canasta vacía (si eligió `4`) o la indicación de que sobra una (si eligió `6`) sin borrar lo seleccionado ni revelar el acierto
- **WHEN** ajusta la selección a `5` manzanas y confirma «Listo»
- **THEN** se anima una manzana por canasta mostrando `5 × 1 = 5` y avanza a la transferencia

#### Scenario: La transferencia cambia de contexto y no exige secuencia memorizada
- **GIVEN** que el jugador llega por primera vez a la fase de conectar con `4` platos en un contexto distinto y `1` manzana en cada uno, con opciones `3 × 1`, `4 × 1` y `5 × 1` sin respuesta resaltada
- **WHEN** conecta o selecciona `3 × 1` o `5 × 1`
- **THEN** no puede avanzar a la celebración, mantiene el mismo reto para corregir sin penalización y permite repartir si duda
- **WHEN** conecta o selecciona `4 × 1` mediante flecha táctil/ratón, toque de punto + opción o teclado
- **THEN** avanza al cierre mostrando una celebración breve acorde a lo realizado (`4` grupos de `1` pieza) sin preguntas nuevas ni cifras heredadas

#### Scenario: Guardado automático y recuperación de la escena
- **GIVEN** un jugador que ha avanzado o realizado una selección/colocación confirmada dentro de la escena de la Tabla del 1
- **WHEN** recarga o sale y retoma la Aventura
- **THEN** recupera exactamente la fase, escena y selección o piezas colocadas sin reiniciar el recorrido por accidente

#### Scenario: Reutilización de la escena valida distribución por grupo y no solo total
- **GIVEN** la escena reutilizable parametrizada con tres grupos de dos (`3 × 2 = 6`) en prueba de reutilización sin construir la tabla del 2
- **WHEN** el jugador intenta confirmar una distribución desigual con el mismo total (`3 / 2 / 1`)
- **THEN** bloquea el avance y permite corregir sin reiniciar la escena
- **WHEN** corrige a una distribución igualitaria (`2 / 2 / 2`)
- **THEN** acepta la solución

#### Scenario: Experiencia móvil sin scroll y soporte trilingüe
- **GIVEN** un navegador móvil en viewport `360 × 740` con puntero táctil y sonido apagado
- **WHEN** el jugador recorre los cuatro estados (`repartir`, `seleccionar`, `conectar`, `cierre`) en `es-419`, `pt-BR` o `en-US`
- **THEN** todos los textos y controles se muestran traducidos en el idioma activo sin desplazamiento vertical ni horizontal en ninguno de los cuatro estados

### Requirement: Puente jugable de 6 × 1 = 1 × 6 tras la introducción de la Tabla del 1

Al completar la introducción (`tabla-1-scene-v1`) desde **Nueva aventura**, el sistema SHALL anunciar la continuidad («Seguir jugando») y reemplazar los dos retos de formulario siguientes por el puente jugable `6 × 1 = 1 × 6` con transferencia a `4` manzanas, sin dropdowns ni botones competidores, con platos reconocibles incluso vacíos, ajuste en `360 × 740` sin scroll, persistencia local y soporte en `es-419`, `pt-BR` y `en-US`.

#### Scenario: El niño descubre las dos operaciones sin saber la tabla
- **GIVEN** un jugador invitado que entra por **Nueva aventura** y completa la introducción de la Tabla del 1 con sonido apagado
- **WHEN** pulsa la salida de celebración («Seguir jugando»), pone una manzana en cada uno de `6` platos mediante toque, arrastre o teclado, y luego pulsa la única acción «Juntar»
- **THEN** ve primero `6` platos con `1` manzana cada uno ligados a `6 × 1 = 6` y después las mismas `6` manzanas juntas en `1` plato ligadas a `1 × 6 = 6` y a `6 × 1 = 1 × 6`
- **WHEN** pasa a la comprobación con `4` manzanas, predice cuántas quedarán al juntarlas y prueba una respuesta equivocada
- **THEN** puede corregir sin perder su avance ni volver al formulario, y al emparejar la escena con su operación la consigna distingue «¿cómo están repartidas?» de «¿cuántas hay?» sin marcar como falso el mismo resultado escrito con factores al revés

#### Scenario: Platos reconocibles incluso vacíos y experiencia móvil 360 × 740 sin scroll
- **GIVEN** un móvil vertical de `360 × 740` CSS px con puntero táctil y sonido apagado
- **WHEN** el jugador reparte las manzanas, junta en un plato, responde con error o acierto en predicción/emparejamiento, o cancela un arrastre (`pointercancel`)
- **THEN** los platos se reconocen visualmente como platos incluso vacíos (borde visible y centro diferenciado, con la manzana claramente sobre el plato sin confundirse con el borde, distinguiendo platos vacíos, platos con una manzana y el plato común)
- **AND** consigna, piezas, destinos, respuesta, mensajes de error y acción principal caben en el área visible sin scroll horizontal ni vertical
- **AND** el gesto táctil no desplaza la página, cancelar el arrastre no modifica el progreso y tocar o usar teclado son alternativas equivalentes al arrastre

#### Scenario: Persistencia local y compatibilidad trilingüe del tramo
- **GIVEN** un jugador que ha avanzado parcialmente dentro del tramo `6 × 1 = 1 × 6` o cambiado el idioma entre `es-419`, `pt-BR` y `en-US`
- **WHEN** recarga la página o sale con «Volver después» y retoma la aventura
- **THEN** recupera exactamente el paso, los platos completados y el estado de la comprobación sin reiniciar el tramo ni mostrar formularios heredados

### Requirement: Cierre fiel de la sesión de Aventura

Al completar una sesión desde **Nueva aventura** (`fromAdventure: true`), el sistema SHALL derivar el resumen de la vista de cierre exclusivamente de la evidencia real de esa sesión de Aventura, sin mostrar el resumen clásico, sin inventar ceros ni medir dominio, excluyendo retos opcionales omitidos de los fallos y conservando intacto el resumen de la ronda clásica en `es-419`, `pt-BR` y `en-US`.

#### Scenario: Cierre después de acertar al primer intento
- **GIVEN** un invitado que empieza por **Nueva aventura**
- **WHEN** completa los retos requeridos correctamente al primer intento
- **THEN** la vista de cierre reconoce el recorrido real de Aventura sin mostrar «Completaste la ronda de cuatro preguntas», «0 de 4 estrellas» ni «Rondas válidas: 0 de 1»
- **AND** si muestra aciertos al primer intento, refleja los intentos reales de la sesión (o los omite si no hay datos fiables)

#### Scenario: Una respuesta corregida no se pierde ni se convierte en primer intento
- **GIVEN** un invitado en **Nueva aventura** que falla un reto y lo corrige, y opcionalmente omite un reto opcional
- **WHEN** termina la sesión de Aventura
- **THEN** el reto corregido cuenta como completado sin convertirse en acierto al primer intento
- **AND** un reto opcional omitido no cuenta como fallo

#### Scenario: Plan válido sin evidencia muestra cierre neutro sin cifras
- **GIVEN** un cierre de Aventura con plan válido pero sin evidencia registrada ni estados confirmados de finalización
- **WHEN** se renderiza la vista de cierre (`fromAdventure: true`)
- **THEN** muestra un cierre neutro positivo y omite las cifras numéricas sin imprimir `0`

#### Scenario: Ronda clásica y soporte trilingüe conservados
- **GIVEN** una sesión jugada en modo clásico (`!fromAdventure`) —incluso tras haber cerrado Aventura en la misma página— y sesiones de Aventura en `es-419`, `pt-BR` o `en-US`
- **WHEN** finaliza cada recorrido
- **THEN** la ronda clásica restaura y conserva exactamente su propio resumen (`currentRound.questionRound.summary`) y controles
- **AND** el cierre de Aventura muestra sus mensajes localizados en `es-419`, `pt-BR` y `en-US`

### Requirement: Cobertura explícita de 1 × 1 a 1 × 10 en Mundo Manzana dentro de Aventura

En la **Tabla del 1** (Mundo Manzana) dentro de Aventura, el sistema SHALL proponer operaciones explícitas `1 × b` (`1..10`) reutilizando los recursos visuales de la escena sin revelar el resultado, guardando cobertura por perfil, retomando `#262` y `#272` según su estado real sin saltarse `#272`, excluyendo sumas o secuencias heredadas y manteniendo `360 × 740` sin scroll en `es-419`, `pt-BR` y `en-US`.

#### Scenario: Retomar una tabla parcialmente practicada en Mundo Manzana
- **GIVEN** un niño invitado que completó `#262` y `#272` y practicó solo algunas operaciones de `1 × 1 … 1 × 10`
- **WHEN** sale y regresa por **Nueva aventura** (o inicia otra ronda de Tabla del 1)
- **THEN** el juego conserva su avance por perfil y le propone una operación pendiente `1 × b` con la estética de Mundo Manzana sin repetir `#262` ni `#272`
- **AND** mantiene la operación `1 × b` visible sin mostrar el resultado antes de que responda

#### Scenario: Salida y reingreso entre la introducción (#262) y el puente (#272)
- **GIVEN** un niño invitado que completó `#262` (`introCompleted === true`) pero no ha completado `#272` (`commuteCompleted === false`)
- **WHEN** sale y regresa por **Nueva aventura** o inicia otra ronda de Tabla del 1
- **THEN** el juego no repite `#262` y retoma `#272` desde su checkpoint si quedó a medias, o lo ofrece desde el inicio si aún no empezó, sin deducir su finalización por haber terminado `#262`

#### Scenario: Completar sin confundir cobertura con dominio ni contar actividades ajenas
- **GIVEN** que el niño completa los retos de multiplicación repartidos en varias rondas cortas en Mundo Manzana, incluyendo al menos una corrección tras error
- **WHEN** se comprueba la cobertura de la Tabla del 1 en ese perfil
- **THEN** existe evidencia directa de las diez operaciones de `1 × 1` a `1 × 10`
- **AND** la respuesta corregida completa la práctica sin registrarse como acierto inicial ni dominio
- **AND** ningún caso se dio por practicado solo por contar, ver una demostración o resolver un patrón, ni se intercalaron «Construye una suma», `1 + 1 = 2` o `44, 45, 46, 47` como práctica obligatoria

#### Scenario: Experiencia móvil 360 × 740, accesibilidad de la estrella y soporte trilingüe
- **GIVEN** un móvil vertical de `360 × 740` CSS px con sonido apagado en `es-419`, `pt-BR` o `en-US`
- **WHEN** el jugador recorre las escenas de Mundo Manzana (`#262`, `#272` y práctica `1 × 1 … 1 × 10`), responde, se equivoca y corrige
- **THEN** consigna, operación `1 × b`, recursos visuales de Mundo Manzana sin revelar la respuesta, opciones y acción principal caben sin scroll horizontal ni vertical, sin dropdowns ni botones competidores y sin desplazar la página con el gesto táctil
- **AND** ninguna escena de Mundo Manzana expone «Fola» en texto, audio de interfaz ni nombres accesibles (`alt=""` si la estrella es decorativa o descripción localizada de la estrella si aporta información)

### Requirement: Aprendizaje ordenado del 1 al 10 con objetos antes del repaso completo en Mundo Manzana

En la **Tabla del 1** (Mundo Manzana) dentro de Aventura, el sistema SHALL guiar primero el aprendizaje en orden de `1` a `10`, presentando para cada factor una acción concreta con objetos (integrando el puente `6 × 1 ↔ 1 × 6` en el factor `6`) seguida de la pregunta explícita `1 × n` sin revelar la respuesta, antes de habilitar el repaso final separado de las diez operaciones.

#### Scenario: Practicar cada factor en orden con acción y pregunta antes del repaso completo
- **GIVEN** un perfil nuevo que entra por **Nueva aventura** en Mundo Manzana
- **WHEN** recorre el aprendizaje de la Tabla del 1
- **THEN** juega en orden del factor `1` al `10`, realizando primero una acción concreta con platos y manzanas (o representación viable) seguida de la pregunta explícita `1 × n` del mismo factor sin mostrar el resultado antes de responder
- **AND** mantiene el puente `6 × 1 ↔ 1 × 6` integrado en el punto natural del factor `6`, sin ruta aparte ni repetición de la demostración
- **AND** solo al completar las diez parejas `acción → pregunta` accede al repaso final separado de las diez operaciones, con pista opcional tras error y resumen fiel a lo jugado

#### Scenario: Error, corrección y reanudación exacta sin perder el hilo
- **GIVEN** un perfil en móvil `360 × 740` (sin scroll horizontal ni vertical) en aprendizaje o en repaso
- **WHEN** responde mal, corrige, sale y vuelve por **Nueva aventura**
- **THEN** no pierde progreso ni salta el reto por error, conserva el punto exacto (factor, paso `acción`/`pregunta` o repaso) y el resumen refleja el recorrido realmente jugado sin alterar el dominio global

### Requirement: Audio coherente con la acción visible en Mundo Manzana y repaso

En **Mundo Manzana** y su repaso (`es-419`, `pt-BR` y `en-US`), el sistema SHALL resolver el audio por escena, fase y estado (`acción`, transición `acción → pregunta`, `error`, `pista` y `repaso`) usando únicamente clips aprobados que correspondan a la acción disponible, sin fallback a consignas viejas distintas y conservando solo texto cuando falte un clip.

#### Scenario: Instrucción pertinente en los factores 7 a 10 y ausencia de clip faltante
- **GIVEN** un recorrido de Tabla del 1 con sonido activo en `es-419`, `pt-BR` o `en-US`
- **WHEN** se reproducen las consignas de `1 × 7`, `1 × 8`, `1 × 9` y `1 × 10` (u otro estado sin clip específico)
- **THEN** el clip realmente reproducido y el texto visible indican exactamente la misma acción disponible y, si no hay elementos para unir, ningún clip pide unirlos
- **AND** cuando falta un clip que encaje, se muestra la consigna correcta en texto sin reproducir un audio equivocado ni generar archivos nuevos
