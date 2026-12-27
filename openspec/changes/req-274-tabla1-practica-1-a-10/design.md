# Design

## Arquitectura y reutilización (sin motor ni modo nuevo)
1. **Almacén local de cobertura por perfil (`multiplo_tabla1_coverage_v1_<namespace>`):**
   - Guarda por perfil (`namespace`, p. ej. `'guest'` o `profileId`):
     - `introCompleted`: booleano (`true` cuando `tabla-1-scene-v1` se completó al menos una vez en ese perfil).
     - `commuteCompleted`: booleano (`true` cuando `tabla-1-commute-v1` se completó al menos una vez en ese perfil).
     - `coveredFactors`: arreglo ordenado de factores `b ∈ {1..10}` con **evidencia directa de multiplicación** (`family === 'multiplicacion'` con `payload.a === 1` y `payload.b === b` resuelto correctamente).
   - **Separación estricta del dominio:** este almacén no modifica `progressionState.tables[1]` ni el cálculo de dominio; un acierto tras error (`firstAttemptCorrect: false`) acredita cobertura de `1 × b` pero nunca `firstAttemptCorrect` ni `accredited`.
   - **Acreditación estricta:** las familias `series-conteo`, `patrones`, `sumas-repetidas`, `agrupaciones` o demostraciones nunca agregan factores a `coveredFactors`.
2. **Orquestación de rondas cortas en Tabla del 1 (`js/adventure-orchestrator.js`):**
   - Cuando `table === 1` y `includeTabla1Practice === true`:
     - Si `!introCompleted` (primera vez o quedó a medias en checkpoint), `activities[0]` es `tabla-1-scene-v1` (`#262`) y `activities[1]` es `tabla-1-commute-v1` (`#272`).
     - Si `introCompleted === true` (y al reanudar o iniciar nueva ronda en el mismo perfil), no se exige repetir `#262` ni `#272` como paso obligatorio: la ronda corta ofrece directamente retos explícitos `1 × b` priorizando los factores pendientes de `1..10` (por ejemplo, `3–5` retos por ronda corta en `warming` / `practice` / `closing`, usando `multiplicacion-template-1` con `a = 1, b = pendingFactor` y distractores válidos de 3 opciones, o `multiplicacion-template-2` con `a = 1, b = pendingFactor` sin revelar la respuesta).
     - **Exclusión en Tabla del 1:** no intercalar `sumas-repetidas` («Construye una suma», `1 + 1 = 2`), `series-conteo` (`44, 45, 46, 47`) ni `patrones` como práctica obligatoria de la Tabla del 1 (sin eliminarlos del catálogo ni alterar otras tablas).
3. **Renderizado en `js/app.js` y `css/styles.css`:**
   - Reutiliza `isProductActivity` (`multiplication-choice-v1`, `1 × b` con 3 opciones claras) y `isMultiplicationRepresentationActivity`, asegurando en `360 × 740` que consigna, operación explícita (`1 × b`), opciones y feedback de error/acierto caben sin scroll horizontal ni vertical y sin revelar la respuesta antes del intento.
   - Al confirmar cada respuesta correcta de `1 × b`, registra el factor `b` en el almacén de cobertura del perfil activo y marca `introCompleted` al completar `tabla-1-scene-v1`.
4. **Alcance acotado:** sin cambios en tablas `2..10`, sin cambios en dominio ni recompensas, sin audios nuevos y sin activar Mini me.
