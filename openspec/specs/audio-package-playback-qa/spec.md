# audio-package-playback-qa Specification

## Purpose

Define el gate de QA de audio (H03) sobre el paquete único versionado de Múltiplo para validar los 1.923 MP3 editoriales, sus manifiestos e IDs y comprobar en navegador real la decodificación y reproducción audible en `es-419`, `pt-BR` y `en-US` desde la entrada normal de UI, verificando además que las opciones no narran.

## Requirements

### Requirement: Gate de inventario y manifiesto sobre paquete único versionado

La suite H03 SHALL validar el artefacto estático único versionado (`dist/pages` en local o el artefacto servido en `MULTIPLO_STAGING_URL` en staging) comprobando que contiene exactamente 1.923 archivos MP3 editoriales (641 por cada locale `es-419`, `pt-BR` y `en-US`), manifiesto raíz y manifiestos por locale concordantes, rutas relativas válidas e `audio_id`s registrados sin duplicados ni entradas extrañas. Los cuatro WAV de efectos SHALL contabilizarse por separado y cualquier WAV histórico de Fola (`assets/audio/fola/*.wav`), clip ausente o sustitución por fixture SHALL provocar el rechazo del paquete/locale afectado.

#### Scenario: Paquete único versionado válido en los tres locales
- **GIVEN** el artefacto candidato construido a partir del catálogo aprobado del repositorio
- **WHEN** se ejecuta el gate de inventario y manifiesto sobre el paquete único
- **THEN** se registran exactamente 1.923 MP3 editoriales (641 en `es-419`, 641 en `pt-BR` y 641 en `en-US`), rutas relativas válidas, `audio_id`s concordantes con el manifiesto y los cuatro WAV de efectos separados

#### Scenario: Rechazo por clip ausente, WAV histórico o sustitución por fixture
- **GIVEN** un paquete o estado con un clip MP3 ausente, una referencia a WAV histórico de Fola o un intento de sustitución por fixture
- **WHEN** se ejecuta la verificación del gate
- **THEN** el resultado rechaza el artefacto o locale afectado con diagnóstico concreto y no lo certifica como apto ni lo sustituye por un fixture

### Requirement: Verificación E2E de decodificación y reproducción audible en los tres locales desde entrada normal

La suite H03 SHALL recorrer la aplicación en Chromium desde la entrada normal de UI (`Inicio` / `Jugar` -> `Aventura` y selector de idioma visible) mediante acciones reales de usuario en el navegador, sin sustituir acciones del niño por llamadas directas a funciones internas. Para cada uno de los tres locales (`es-419`, `pt-BR`, `en-US`), SHALL observar, registrar y demostrar muestra audible para **entrada** (`phase:warming`), **instrucción** (`activity:*`) y **feedback** (`feedback:retry` / `feedback:success`), distinguiendo explícitamente entre solicitud/respuesta HTTP local y decodificación/reproducción audible real (`readyState >= 2`, `duration > 0` y progreso o evento de reproducción/decodificación comprobable). Si un evento muestra solo solicitud de red sin reproducción audible comprobable, usa un WAV histórico o falla por clip ausente, el locale afectado SHALL declararse `NO APTO`.

#### Scenario: Comportamiento principal de reproducción audible en es-419, pt-BR y en-US
- **GIVEN** el artefacto candidato y el catálogo aprobado servidos localmente (o en `MULTIPLO_STAGING_URL` en CI)
- **WHEN** el navegador inicia Aventura desde `Inicio`/`Jugar` y recorre entrada, instrucción y feedback en `es-419`, `pt-BR` y `en-US` mediante controles visibles
- **THEN** se registran inventario, ruta local e `audio_id` de cada muestra y se demuestra solicitud local correcta, decodificación y reproducción audible real en los tres locales

#### Scenario: Regresión o límite de alcance por ausencia de audio comprobable
- **GIVEN** una ejecución con WAV histórico, clip ausente (404) o elemento de audio sin decodificación/reproducción audible comprobable
- **WHEN** se evalúa el resultado del locale afectado
- **THEN** no se acepta el locale afectado, se emite resultado `NO APTO` con evidencia del fallo y no se sustituye por un fixture

### Requirement: Las opciones de respuesta no narran

La suite H03 SHALL verificar en el recorrido real de Aventura que las opciones de respuesta interactivas (por ejemplo botones `data-answer`) no disparan locuciones de opción ni narración de números (`numero_*`), reservando la narración editorial para entrada/fase, instrucción de actividad, pistas y retroalimentación.

#### Scenario: Opciones de respuesta no disparan narración
- **GIVEN** una actividad de Aventura activa con opciones de respuesta visibles
- **WHEN** el navegador interactúa con las opciones de respuesta
- **THEN** no se solicitan ni se reproducen clips de narración de opciones ni de números (`numero_*`) asociados a la opción

#### Scenario: Prueba negativa detecta narración indebida en opciones
- **GIVEN** un escenario controlado donde la interacción con una opción intenta disparar narración de número u opción
- **WHEN** se ejecuta la verificación contractual o de auditoría de H03
- **THEN** la prueba falla de forma determinista reportando la narración indebida en opciones

### Requirement: Aislamiento de red, pruebas negativa/positiva y soporte pre-PR1 vs. post-PR1

Antes del PR1, la suite H03 SHALL construir y servir localmente el paquete único del worktree con red externa bloqueada, sin exigir ni consultar `http://192.168.0.194:8101`, GitHub Pages ni `https://api.pilopia.com`. Cuando se ejecute en `e2e-staging` (post-PR1) con `MULTIPLO_STAGING_URL`, SHALL validar contra la URL de staging permitiendo únicamente su origen y bloqueando tráfico a `localhost`/`127.0.0.1`, GitHub Pages o `https://api.pilopia.com`. La entrega SHALL incluir al menos una prueba negativa reproducible que falle ante regresiones y una prueba positiva con capturas del recorrido, comandos y trazabilidad de SHA.

#### Scenario: Ejecución local pre-PR1 sobre el paquete único con red externa bloqueada
- **GIVEN** que `MULTIPLO_STAGING_URL` no está definida en el worktree
- **WHEN** se ejecuta `npm run test:req163:e2e` o `npm run test:e2e`
- **THEN** la suite verifica el paquete único local `dist/pages`, bloquea toda red externa y no realiza llamadas a `192.168.0.194`, GitHub Pages ni `https://api.pilopia.com`

#### Scenario: Ejecución parametrizada en staging mediante MULTIPLO_STAGING_URL
- **GIVEN** que `MULTIPLO_STAGING_URL` apunta al contenedor staging (`http://192.168.0.194:8101`)
- **WHEN** `e2e-staging` ejecuta `npm run test:e2e:staging`
- **THEN** la suite verifica el artefacto servido en staging en los tres locales sin tráfico a `localhost`, GitHub Pages ni `https://api.pilopia.com`
