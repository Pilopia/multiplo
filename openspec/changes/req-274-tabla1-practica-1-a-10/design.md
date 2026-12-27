# Design

## Arquitectura y reutilización en Mundo Manzana (sin motor ni mapa nuevo)
1. **Almacén local de cobertura por perfil (`multiplo_tabla1_coverage_v1_<namespace>`):**
   - Guarda por perfil (`namespace`, p. ej. `'guest'` o `profileId`):
     - `introCompleted`: booleano (`true` únicamente cuando `tabla-1-scene-v1` se completó en ese perfil).
     - `commuteCompleted`: booleano (`true` únicamente cuando `tabla-1-commute-v1` se completó en ese perfil). Nunca se deduce de `introCompleted`.
     - `coveredFactors`: arreglo ordenado de factores `b ∈ {1..10}` con **evidencia directa de multiplicación** (`family === 'multiplicacion'` con `payload.a === 1` y `payload.b === b` resuelto correctamente).
   - **Separación estricta del dominio:** este almacén no modifica `progressionState.tables[1]` ni el cálculo de dominio; un acierto tras error (`firstAttemptCorrect: false`) acredita cobertura de `1 × b` pero nunca `firstAttemptCorrect` ni `accredited`.
   - **Acreditación estricta:** las familias `series-conteo`, `patrones`, `sumas-repetidas`, `agrupaciones` o demostraciones nunca agregan factores a `coveredFactors`.
2. **Transición exacta entre `#262`, `#272` y práctica `1 × 1 … 1 × 10` (`js/adventure-orchestrator.js` + `sessionRecovery`):**
   - Si existe un checkpoint activo en `sessionRecovery`, se retoma exactamente en la actividad/paso confirmado (`#262`, `#272` o práctica `1 × b`).
   - Al generar un plan de Tabla del 1 (`table === 1` con `includeTabla1Practice === true`):
     - **Caso 1 (`!introCompleted`):** inicia con `#262` (`tabla-1-scene-v1`) en `warming`, seguido de `#272` (`tabla-1-commute-v1`) y retos `1 × b` pendientes.
     - **Caso 2 (`introCompleted && !commuteCompleted`):** omite `#262` y ofrece `#272` (`tabla-1-commute-v1`) al inicio, seguido de retos `1 × b` pendientes (y si `#272` quedó a medias en `sessionRecovery`, lo retoma desde su checkpoint).
     - **Caso 3 (`introCompleted && commuteCompleted`):** omite `#262` y `#272` y propone rondas cortas (`3–5` retos) con factores pendientes de `1..10`.
   - **Exclusión en Tabla del 1:** no intercalar `sumas-repetidas` («Construye una suma», `1 + 1 = 2`), `series-conteo` (`44, 45, 46, 47`) ni `patrones` como práctica obligatoria de la Tabla del 1 (sin eliminarlos del catálogo ni alterar otras tablas).
3. **Experiencia visual de Mundo Manzana (`js/app.js`, `js/tabla-1-scene.js`, `js/tabla-1-commute-scene.js` y `css/styles.css`):**
   - Los retos de `1 × b` reutilizan la estética de **Mundo Manzana** (`assets/objects/manzana.svg`, `assets/objects/plato.svg`, la estrella) para que la práctica pertenezca al mismo mundo que `#262` y `#272`, manteniendo visible la operación explícita `1 × b`, una consigna corta, un gesto/elección clara (`3` opciones) y sin revelar el resultado escrito antes de responder.
   - **Nombres accesibles de la mascota en Mundo Manzana:** la mascota se llama **«la estrella»**, no «Fola». Ninguna escena de Mundo Manzana debe exponer «Fola» en texto, audio de interfaz ni nombres accesibles. En los tres `alt="Fola"` actuales de `js/tabla-1-scene.js` y `js/tabla-1-commute-scene.js` (y en la práctica `1 × b`), usar `alt=""` si la imagen es decorativa o la descripción localizada de la estrella (`es-419`, `pt-BR`, `en-US`) si aporta información, conservando sin cambios archivos, clases CSS, catálogo e IDs internos no expuestos al jugador.
   - Sin mapa nuevo ni cambios en los mundos siguientes (`#265`+).
   - En `360 × 740`, consigna, objetos, operación `1 × b`, opciones y feedback de error/acierto caben sin scroll horizontal ni vertical y con áreas cómodas de toque.
4. **Alcance acotado:** sin cambios en tablas `2..10`, sin cambios en dominio ni recompensas, sin audios nuevos y sin activar Mini me.
