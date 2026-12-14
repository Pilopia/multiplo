# Spec Delta

## ADDED Requirements

### Requirement: Las actividades obligatorias de producto bloquean el avance en cualquier fase

Una actividad obligatoria de un plan nuevo SHALL aplicar la mecánica de producto cuando su payload identifica la plantilla de multiplicación habilitada, aunque su fase sea `warming`, `training` o `closing` y aunque no ocupe el índice 0. La actividad SHALL conservar su ejercicio durante los reintentos; un fallo SHALL mantener el índice y un acierto SHALL ser condición para avanzar. Al cambiar de actividad, el feedback de la actividad anterior SHALL reiniciarse.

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
