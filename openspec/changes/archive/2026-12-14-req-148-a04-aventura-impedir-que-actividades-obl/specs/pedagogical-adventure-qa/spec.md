# Spec Delta

## ADDED Requirements

### Requirement: La QA prueba el contrato negativo y positivo de actividades obligatorias

La QA del Change SHALL verificar desde la entrada normal de Aventura, con navegador local y red externa bloqueada, que cada fase conectada impide avanzar sin resolución válida, conserva índice y evidencia tras error, permite un único avance tras acierto, deja omitir solo retos opcionales y ofrece salida segura para plantillas obligatorias desconocidas. La evidencia SHALL incluir la prueba negativa que falla contra el comportamiento previo y la prueba positiva posterior al cambio, junto con comandos, SHA, resultados y revisión independiente.

#### Scenario: La regresión negativa cubre las tres fases

- **DADO** una actividad obligatoria sintética en `warming`, `training` y `closing`
- **CUANDO** el executor del navegador intenta avanzar sin responder o después de una respuesta incorrecta
- **ENTONCES** observa que índice, fase y evidencia permanecen sin cambios y que no se registra un éxito ficticio

#### Scenario: La prueba positiva comprueba avance único

- **DADO** una actividad obligatoria conectada con una respuesta válida disponible
- **CUANDO** el niño selecciona la respuesta correcta y pulsa `Continuar` repetidamente
- **ENTONCES** el recorrido avanza exactamente una vez, limpia el feedback anterior y conserva una sola evidencia de la actividad

#### Scenario: La QA separa omisión opcional y salida segura

- **DADO** un reto opcional y una plantilla obligatoria desconocida dentro de recorridos sintéticos
- **CUANDO** el niño omite el reto y elige salir de la plantilla desconocida
- **ENTONCES** el reto se omite sin penalización, la salida desconocida no registra aprendizaje ni éxito y el recorrido permanece utilizable

#### Scenario: La evidencia del navegador no usa atajos internos

- **DADO** un servidor local del worktree y la entrada infantil normal
- **CUANDO** el executor configurado ejecuta el E2E del Change
- **ENTONCES** las acciones de respuesta, error, acierto, omisión y salida se realizan mediante controles visibles, sin sustituirlas por llamadas directas a funciones, y se guardan capturas o clip del recorrido
