# independent-publication-verification Specification

## Purpose

Define la verificación local y reproducible que demuestra que Múltiplo conserva su publicación independiente, su artefacto estático y su juego vigente sin convertir este Change en una migración o modificación de infraestructura.

## Requirements

### Requirement: Preservar la identidad y el orden del repositorio

La verificación SHALL tratar el Issue #1 de `Pilopia/multiplo` como la única autorización de este Change, conservar la numeración y secuencia FIFO vigentes y no ejecutar ni requerir el Issue #11. SHALL trabajar únicamente en este repositorio y documentar cualquier incidencia externa sin repararla.

#### Scenario: Dependencias y orden
- **GIVEN** el Issue #1 es el incremento autorizado
- **WHEN** se prepara y verifica el Change
- **THEN** no se ejecuta ni se requiere el Issue #11, se conserva el orden FIFO y no se invoca otro repositorio o Change como dependencia de implementación

#### Scenario: Antecedentes no vinculantes
- **GIVEN** existen comentarios históricos que mencionan `silverberdi/multiplo` o adaptaciones de publicación
- **WHEN** se interpreta el alcance vigente
- **THEN** se usa el cuerpo autocontenido del Issue #1 y no se consulta, reabre ni modifica el repositorio histórico ni decisiones de producto resueltas

### Requirement: Conservar la publicación independiente y sus límites externos

La aplicación SHALL conservar su artefacto y despliegue autónomos, la ruta relativa de métricas `/api/metrics` y la ruta del Worker `multiplo.silverman.pro/api/metrics*`, sin crear una subcarpeta física, cambiar el montaje, alterar DNS, proxy, redirecciones, CNAME, GitHub Pages, workflow, base path o estructura de repositorios. Cualquier dominio `api.pilopia.com` SHALL tratarse únicamente como infraestructura externa fuera de alcance, no como configuración que este repositorio deba conservar. La verificación SHALL tratar un crédito institucional requerido como contenido, no como destino de despliegue, y SHALL excluir los sitios históricos de `silverman.pro`.

#### Scenario: Configuración pública conservada
- **GIVEN** existe una configuración local para la publicación independiente de Múltiplo
- **WHEN** se inspecciona y compara durante el Change
- **THEN** se conservan su montaje, artefacto, base path, workflow, CNAME, la ruta relativa `/api/metrics` y la ruta del Worker `multiplo.silverman.pro/api/metrics*`, sin crear una ubicación física `/multiplo/` dentro de otro portal; `api.pilopia.com`, si aparece como referencia externa, no se exige ni se valida como configuración del repositorio

#### Scenario: Límites de sistemas externos
- **GIVEN** una discrepancia pertenece a DNS, proxy, portal, Pages, redirección, API, otro repositorio o un sitio histórico
- **WHEN** se documenta la evidencia local disponible
- **THEN** se registra como limitación externa y no se consulta públicamente, despliega, modifica ni intenta reparar

### Requirement: Inspeccionar la configuración efectiva sin modificarla

La verificación SHALL inspeccionar `.github/workflows/deploy.yaml`, `package.json`, `scripts/build-pages-artifact.mjs`, `manifest.webmanifest` y las referencias locales a recursos, y SHALL documentar sus valores efectivos y referencias relevantes en los artefactos del Change. Durante este Change no SHALL modificarse ninguno de esos archivos ni sus referencias.

#### Scenario: Inspección de archivos protegidos
- **GIVEN** existen los archivos de workflow, scripts, manifest y configuración indicados
- **WHEN** se realiza el inventario antes y después de las verificaciones
- **THEN** se identifican sus entradas, comandos, rutas, allowlist y referencias locales, y el diff de esos archivos permanece vacío

#### Scenario: Servido sin prefijo físico
- **GIVEN** la aplicación se sirve en localhost con la configuración real del repositorio
- **WHEN** se inicia el servidor local
- **THEN** no se impone `/multiplo/` como carpeta física y las rutas relativas del juego se resuelven según la configuración existente

### Requirement: Validar preparación de Fola y el artefacto Pages

La verificación SHALL usar el ZIP canónico disponible en `.cache/multiplo-fola-v1.1.0-audios-490.zip` o una ruta local explícita, validar SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` y el manifiesto de 490 clips, y revisar `dist/pages` contra la allowlist vigente de `index.html`, `manifest.webmanifest`, CSS, JS y assets. SHALL registrar toda discrepancia preexistente y no inventar, sustituir ni versionar audios.

#### Scenario: Preparación canónica
- **GIVEN** el ZIP local coincide con el checksum fijado y contiene el catálogo canónico
- **WHEN** se ejecuta la preparación existente
- **THEN** se validan 490 clips, sus rutas y hashes, y los recursos quedan disponibles en la ubicación generada esperada

#### Scenario: ZIP ausente, alterado o incompleto
- **GIVEN** falta la caché o el ZIP no coincide con SHA-256, manifiesto o archivos requeridos
- **WHEN** se ejecuta la preparación
- **THEN** se registra `BLOCKED` antes de ejecutar `npm run prepare:fola` si falta el ZIP local, evitando la descarga automática de `RELEASE_URL`; si el ZIP local existe pero falla SHA-256, manifiesto o archivos requeridos, la preparación falla con evidencia explícita, no marca un resultado PASS ficticio ni crea una publicación parcial silenciosa

#### Scenario: Allowlist sin archivos ajenos
- **GIVEN** existe un build de Pages
- **WHEN** se inspecciona `dist/pages`
- **THEN** se comprueba la allowlist de publicación, se excluyen archivos internos de Worker/D1, SQL, tests, docs, OpenSpec, dependencias y secretos, y no se crea, elimina ni altera CNAME o workflow

### Requirement: Verificar el juego local y conservar sus contratos

El artefacto generado en `dist/pages` SHALL servirse mediante un servidor estático local cuya raíz sea exactamente `dist/pages`, y los checks de navegador SHALL navegar a la URL de ese servidor, no a la raíz del repositorio ni a una aplicación de desarrollo distinta. Ese artefacto servido SHALL permitir inicio, ronda completa, recarga, recursos, audio, manifest y progreso precargado sin renombrar claves de almacenamiento, migrar datos de otro origen ni bloquearse por fallo de audio o almacenamiento. SHALL conservar las reglas vigentes: tablas 1–10, tabla 1 con al menos 3/4, tablas 2–10 con dos de las últimas tres rondas calificadas y siete factores distintos acertados inicialmente, repaso no calificable para desbloqueo, estrellas de 0 a 4, desbloqueos no regresivos y ninguna tabla 11.

#### Scenario: Flujo completo y recarga del artefacto publicado
- **GIVEN** `dist/pages` contiene el build generado, se levanta un servidor estático local con esa carpeta como raíz y el progreso sintético está precargado
- **WHEN** el navegador abre la URL del servidor estático y ejecuta inicio, ronda completa, recarga, recursos, audio o Fola, manifest, progreso y responsive
- **THEN** se conservan navegación, preguntas, audio o texto de fallback, manifest, recursos, progreso y claves locales del artefacto servido, sin ejecutar los checks contra la raíz del repositorio ni imponer un prefijo físico

#### Scenario: Reglas y progreso vigentes
- **GIVEN** se ejecuta una ronda con datos sintéticos
- **WHEN** se calculan estrellas y desbloqueos
- **THEN** se aplican los umbrales vigentes, el repaso no cuenta para dominio, ningún desbloqueo retrocede y no aparece una tabla 11

#### Scenario: Falla de audio o almacenamiento
- **GIVEN** el navegador rechaza audio o una operación local falla
- **WHEN** el niño continúa el flujo
- **THEN** el texto y controles siguen disponibles, el juego no queda bloqueado y no se cambia la clave de almacenamiento para ocultar el fallo

### Requirement: Tolerar la falla de métricas sin afectar el juego

La aplicación SHALL seguir disponible cuando un mock local intercepte o haga fallar la red de métricas; la verificación SHALL usar datos sintéticos, no tráfico público ni datos infantiles reales, y SHALL comprobar que una ronda puede terminar sin mensaje técnico infantil ni dependencia de un Worker remoto.

#### Scenario: Red de métricas interceptada
- **GIVEN** el mock local rechaza o deja sin red las solicitudes de métricas
- **WHEN** el jugador inicia y termina una ronda
- **THEN** navegación, audio, progreso local y cierre de ronda siguen funcionando, y no se abre ningún destino público

### Requirement: Ejecutar QA local con evidencia determinista

La verificación SHALL registrar comandos, conteos, escenarios, archivos y resultados reales. Si existe lockfile SHALL ejecutar `npm ci` antes de las pruebas; SHALL comprobar antes la existencia local del ZIP Fola y registrar `BLOCKED` sin ejecutar `npm run prepare:fola` si falta; cuando exista, SHALL ejecutar `npm run prepare:fola`, `npm run build:pages`, `npm test` y `npm run test:e2e` con Chromium local. Antes de cada subtest E2E SHALL bloquear solicitudes a `fonts.googleapis.com` y `fonts.gstatic.com`. Para cambios de métricas, SHALL inspeccionar primero los scripts y ejecutar además `npm run test:metrics` solo en modo local. Los checks de navegador SHALL ser ejecutados por el executor configurado con evidencia observable; no se delegarán navegación, viewport o concurrencia automatizables a una validación humana.

#### Scenario: QA declarado y navegador local
- **GIVEN** el repositorio y sus dependencias están preparados
- **WHEN** se ejecutan los comandos QA declarados
- **THEN** se registran sus exit codes y resultados reales, el navegador usa el runtime local disponible y cualquier fallo real queda reportado sin sustituirse por PASS

#### Scenario: Datos y evidencia sin exposición externa
- **GIVEN** se necesitan fixtures, mocks o capturas para verificar el comportamiento
- **WHEN** se generan evidencias
- **THEN** solo contienen datos sintéticos y capturas locales de UI cuando aplique, sin secretos, datos infantiles reales, navegación pública ni consultas a otros servicios

#### Scenario: Solicitudes de fuentes externas bloqueadas
- **GIVEN** un subtest E2E inicia el navegador local
- **WHEN** la página intenta solicitar `fonts.googleapis.com` o `fonts.gstatic.com`
- **THEN** ambas solicitudes se bloquean antes de la ejecución del subtest y la verificación continúa únicamente con recursos locales o fallback de fuentes
