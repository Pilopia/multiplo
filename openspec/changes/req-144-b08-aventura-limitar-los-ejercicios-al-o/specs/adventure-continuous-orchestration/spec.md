# Spec Delta

## MODIFIED Requirements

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
