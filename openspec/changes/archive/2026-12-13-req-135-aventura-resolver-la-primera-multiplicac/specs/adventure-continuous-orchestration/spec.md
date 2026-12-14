# Spec Delta

## ADDED Requirements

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

La recuperación de una sesión o plan ya guardado SHALL respetar su índice, plantilla y payload originales. El nuevo bloqueo de la primera multiplicación SHALL NOT migrar, reescribir ni reclasificar una actividad histórica.

#### Scenario: Reanudar una actividad histórica
- **DADO** un plan guardado cuyo índice 0 usa una plantilla distinta de `multiplicacion-template-1`
- **CUANDO** se reanuda el plan
- **ENTONCES** se presenta su actividad y payload originales sin aplicar la regla del ejercicio nuevo
