# Spec Delta

## MODIFIED Requirements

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
