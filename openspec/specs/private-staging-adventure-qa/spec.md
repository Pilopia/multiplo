# private-staging-adventure-qa Specification

## Purpose

Define la verificación E2E de caja negra del recorrido infantil de Aventura en Múltiplo (tres fases, ayuda, omisión solo de reto, recuperación tras recarga, teclado, nombres accesibles y responsive en tres tamaños), con soporte parametrizado para el ambiente privado de staging y aislamiento estricto respecto a producción.

## Requirements

### Requirement: Recorrido E2E de caja negra por las tres fases desde Inicio y Jugar

La suite H02 SHALL navegar la aplicación desde la entrada normal (`Inicio` / `Jugar`) mediante acciones visibles del navegador, sin sustituir los gestos del niño por llamadas directas a módulos o funciones internas, y SHALL cubrir las tres fases de Aventura (`calentamiento`, `entrenamiento` y `estiramiento`): responder correctamente, fallar, reintentar, usar ayuda, omitir únicamente un reto opcional y recargar estado parcial conservando el progreso sin duplicar intentos ni interacciones.

#### Scenario: Comportamiento principal en las tres fases y recuperación tras recarga
- **GIVEN** el servidor local del worktree (antes de PR1) o el artefacto desplegado en `MULTIPLO_STAGING_URL` (en `e2e-staging`), con datos sintéticos reproducibles
- **WHEN** el navegador inicia Aventura desde `Inicio`/`Jugar`, responde, falla, reintenta, solicita ayuda, omite solo un reto opcional, recarga en estado parcial y completa el recorrido por las tres fases
- **THEN** la aplicación conserva el estado parcial recuperado sin duplicar evidencia, permite continuar y completar el ejercicio y registra la evidencia de fases, interacción, feedback, navegación y recuperación

#### Scenario: Rechazo de omisión indebida en actividad obligatoria
- **GIVEN** una actividad obligatoria de Aventura abierta desde la ruta infantil normal
- **WHEN** la prueba intenta omitir o avanzar sin completar la actividad obligatoria
- **THEN** el sistema impide el avance inválido y conserva la actividad obligatoria sin registrar éxito ficticio

### Requirement: Validación responsive en móvil, tablet y escritorio sin desbordamiento

La suite H02 SHALL verificar el recorrido infantil en los tres viewports objetivo (`360×800`, `768×1024` y `1280×800`) comprobando ausencia de desbordamiento horizontal (`scrollWidth <= innerWidth`), visibilidad y accionabilidad de controles esenciales en cada fase.

#### Scenario: Recorrido en los tres tamaños de pantalla
- **GIVEN** la aplicación cargada en los viewports `360×800`, `768×1024` y `1280×800`
- **WHEN** se recorren `Inicio`, las fases de Aventura, feedback y recuperación
- **THEN** ningún viewport presenta desbordamiento horizontal ni controles esenciales recortados u ocultos

### Requirement: Camino completo por teclado con foco observable y nombres accesibles

La suite H02 SHALL ejecutar un recorrido operable mediante teclado (`Tab` / `Enter` / `Space` / flechas según control) verificando que cada control esencial alcanzado posee nombre accesible no vacío y foco observable, y que tras recarga el foco y el estado recuperado siguen siendo utilizables. Un fallo en foco, nombre accesible, recuperación o desbordamiento SHALL producir resultado `NO APTO` con captura de pantalla adjunta.

#### Scenario: Regresión o límite de alcance por teclado y recarga
- **GIVEN** una ejecución por teclado desde `Inicio`/`Jugar` y una recarga en estado parcial
- **WHEN** se retoma y completa el ejercicio mediante teclado
- **THEN** el foco observable y los nombres accesibles de los controles esenciales son válidos y el estado recuperado es utilizable; ante cualquier fallo se registra `NO APTO` junto con la captura del estado fallido

### Requirement: Prueba negativa reproducible y evidencia visual

La entrega H02 SHALL incluir al menos una prueba negativa reproducible que falle ante regresiones de desbordamiento, pérdida de foco/nombre accesible, atajo inválido o tráfico no autorizado, y una prueba positiva que registre SHA cuando aplique, comandos, resultados y capturas locales del recorrido.

#### Scenario: Prueba negativa detecta regresión de contrato H02
- **GIVEN** un estado o fixture controlado que introduce desbordamiento horizontal, falta de nombre accesible o intento de tráfico prohibido
- **WHEN** se ejecuta la verificación negativa de H02
- **THEN** la prueba falla de forma determinista reportando el incumplimiento concreto

### Requirement: Aislamiento de red y separación pre-PR1 vs. post-PR1

Antes del PR1, la suite H02 SHALL ejecutarse únicamente contra el servidor local del worktree con red externa bloqueada, sin exigir ni consultar `http://192.168.0.194:8101`, GitHub Pages ni `https://api.pilopia.com`. Cuando se ejecute con `MULTIPLO_STAGING_URL` en `e2e-staging` (post-PR1), SHALL navegar `MULTIPLO_STAGING_URL` y, si el recorrido usa identidad o progreso, usar `http://192.168.0.194:8104` con cuentas sintéticas (`MULTIPLO_STAGING_*`), rechazando y registrando como fallo cualquier solicitud hacia `localhost`/`127.0.0.1` (en modo staging), GitHub Pages o la API de producción `https://api.pilopia.com`.

#### Scenario: Ejecución local pre-PR1 sin red externa ni staging LAN
- **GIVEN** que `MULTIPLO_STAGING_URL` no está definida en el worktree
- **WHEN** se ejecuta `npm run test:req162:e2e` o `npm run test:e2e`
- **THEN** la prueba levanta el servidor local del worktree, bloquea toda red externa y no realiza solicitudes a `192.168.0.194`, GitHub Pages ni `https://api.pilopia.com`

#### Scenario: Ejecución parametrizada para staging en CI
- **GIVEN** que `MULTIPLO_STAGING_URL` apunta al contenedor staging (`http://192.168.0.194:8101`)
- **WHEN** `e2e-staging` ejecuta `npm run test:e2e:staging`
- **THEN** la suite navega el contenedor staging, permite únicamente `MULTIPLO_STAGING_URL` (y `http://192.168.0.194:8104` si aplica identidad/progreso) y falla si detecta tráfico a `localhost`, GitHub Pages o `https://api.pilopia.com`
