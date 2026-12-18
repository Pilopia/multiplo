# Spec Delta

## ADDED Requirements

### Requirement: La regresión de entrada se prueba con interacción visible en Chromium local
La QA SHALL ejecutar en Chromium local, con datos sintéticos y red externa bloqueada, una prueba negativa que falle ante el comportamiento previo de toque perdido o `Continuar` inerte y una prueba positiva desde `Jugar gratis` y `Nueva aventura` hasta la primera actividad real. La evidencia SHALL registrar SHA o artefacto candidato, comandos, resultado, viewport y captura o traza redactada; no SHALL afirmar la causa del síntoma reportado si no se reproduce bajo las condiciones probadas.

#### Scenario: Prueba negativa detecta control disponible antes de handlers
- **DADO** un fixture local que demora 2,4 segundos la preparación de la aplicación
- **CUANDO** la prueba intenta activar la entrada durante la ventana de preparación
- **ENTONCES** la aserción rechaza un control aparentemente disponible pero sin efecto y conserva el diagnóstico de la condición observada

#### Scenario: Prueba positiva observa actividad real por ambas entradas
- **DADO** Chromium con red externa bloqueada y un viewport móvil táctil
- **CUANDO** el recorrido entra por `Jugar gratis` y luego por `Nueva aventura`, pulsando `Continuar` una sola vez en cada caso
- **ENTONCES** cada recorrido llega a la primera actividad con consigna y controles visibles, registra el clic y no presenta una transición duplicada

### Requirement: La evidencia separa audio fallido de la entrada usable
La QA SHALL repetir la prueba positiva con narración disponible y con narración demorada o fallida. SHALL verificar que el resultado de entrada y la actividad real no dependen de la finalización del audio, y SHALL marcar como pendiente cualquier validación de staging o dispositivo físico no ejecutada.

#### Scenario: Audio fallido no produce un falso bloqueo
- **DADO** una bienvenida local con reproducción rechazada o clip simulado como fallido
- **CUANDO** el niño pulsa `Continuar`
- **ENTONCES** la evidencia muestra texto equivalente y primera actividad operable, sin reintentos agresivos ni navegación externa
