# Spec Delta

## MODIFIED Requirements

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

### Requirement: Las actividades obligatorias de producto bloquean el avance en cualquier fase

Una actividad obligatoria de un plan nuevo SHALL aplicar la mecánica de producto cuando su payload identifica la plantilla de multiplicación habilitada, aunque su fase sea `warming`, `training` o `closing` y aunque no ocupe el índice 0. La actividad SHALL conservar su ejercicio durante los reintentos; un fallo SHALL mantener el índice y un acierto SHALL ser condición para avanzar. Cada respuesta enviada SHALL registrar el resultado real con ciclo, actividad, objetivo e intento, sin cambiar el resultado ya registrado del primer intento. Al cambiar de actividad, el feedback de la actividad anterior SHALL reiniciarse. `Continuar`, omitir o abrir una vista sin envío SHALL NOT registrar una respuesta ni duplicar evidencia.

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

