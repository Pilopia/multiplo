# Design

## Context

Véase [proposal.md](./proposal.md) para la motivación y el alcance. En la línea base actual:
- `js/i18n-contract.js` y `js/i18n-inventory.js` implementan el catálogo tipado trilingüe (`es-419`, `pt-BR`, `en-US`), la validación de gramática/parámetros y el runtime (`createI18nRuntime`, `renderLanguageSelector`), pero solo cubren un subconjunto reducido de claves de Aventura (`adventure.welcome`, `adventure.continue`, `adventure.hint`, `adventure.multiplication.*`, `adventure.support.*`).
- `js/app.js` (`renderAdventureView`, `appendB10Support`, `renderFinView`, `startWelcome`, `sessionRecoveryCallbacks.onInterrupt`, `ADVENTURE_PHASE_LABELS`), `js/agrupaciones.js` (`renderGroupingPractice`), `js/fola-adventure-text.js` e `index.html` contienen cadenas fijas en español para fases, consignas de familias (`agrupaciones`, `sumas-repetidas`, `series-conteo`, `patrones`, `memoria-asociacion`, `multiplicacion` B07/B10), controles, errores, aciertos, ayudas, abandono y cierre.
- `onLanguageChange` en `js/app.js` actualiza `document.documentElement.lang` y `I18N_NODES`, pero no re-renderiza la vista activa de Aventura (`renderAdventureView`), ni los resúmenes de `fin` ni los textos dinámicos de `inicio`.
- Las pruebas existentes `tests/i18n-contract.test.js`, `tests/editorial-contract.test.js`, `tests/request-67-portuguese-editorial.test.js` y `tests/request-68-english-editorial.test.js` exigen paridad exacta entre `inventoryKeys()`, `CONTRACT_INVENTORY_KEYS`, `BASE_CATALOG`, `PT_BR_CATALOG` y `EN_US_CATALOG`, además de prohibir el número `11` en los catálogos `pt-BR` y `en-US`.

## Goals / Non-Goals

**Goals:**
- Traducir mediante el catálogo i18n existente todos los estados infantiles de Aventura en `es-419`, `pt-BR` y `en-US` (fases, consignas, controles, etiquetas `aria-label` y `role="status"`, error/reintento, acierto, pistas/ayudas, abandono/interrupción y final).
- Permitir el cambio de idioma en caliente desde el selector autorizado re-renderizando la UI infantil activa sin alterar `cycleId`, `activityIndex`, `phase`, progreso, estrellas, evidencia ni `adventureAnswerStates`.
- Mantener compatibilidad con pruebas existentes del contrato i18n/editorial y con la ejecución E2E local y `MULTIPLO_STAGING_URL`.

**Non-Goals:**
- No producir, modificar ni descargar archivos de audio ni alterar el mapeo editorial de voz.
- No traducir el área adulta, opciones adultas ni otras secciones fuera de los estados infantiles de Aventura.
- No modificar infraestructura, API, workflows de Pages ni despliegue.

## Decisions

1. **Extender el catálogo e inventario i18n existentes como única fuente de verdad**
   - *Decisión:* Añadir las nuevas claves de Aventura en `js/i18n-inventory.js` (`MESSAGE_INVENTORY`) y en `js/i18n-contract.js` (`CONTRACT_INVENTORY_KEYS`, `BASE_CATALOG`, `PT_BR_CATALOG`, `EN_US_CATALOG`), respetando estrictamente la gramática `segmento(.segmento)*` (`[a-z][a-z0-9]*`) y parámetros en minúsculas.
   - *Alternativa descartada:* Crear un diccionario paralelo específico de Aventura en `fola-adventure-text.js` o en `app.js`. Se descarta porque fragmentaría la validación de contrato y duplicaría la resolución de locales.

2. **Inyectar traductor opcional en componentes desacoplados (`agrupaciones.js`, `b10Text`)**
   - *Decisión:* `renderGroupingPractice` aceptará una opción opcional `t(key, parameters, fallback)` (con respaldo por defecto que interpola el texto español existente si se invoca sin runtime i18n en pruebas unitarias aisladas). En `js/app.js`, `b10Text` resolverá primero mediante `i18n.t` las claves equivalentes en el catálogo trilingüe y conservará `getFolaText` como respaldo en español.
   - *Alternativa descartada:* Importar el singleton de `app.js` desde `agrupaciones.js`. Se descarta para no crear dependencias circulares ni acoplar el módulo puro al DOM global.

3. **Re-renderizado reactivo sin pérdida de estado en `onLanguageChange`**
   - *Decisión:* En `js/app.js`, `onLanguageChange` actualizará `I18N_NODES` (incluyendo etiquetas estáticas de `view-aventura` y `view-fin` como la etiqueta de sección, `btn-adventure-skip`, `btn-adventure-exit`, `btn-fin-repeat`, `btn-fin-home`, `btn-fin-open-wardrobe`, `btn-fin-continue`, `adventure-guidance`) y, según `currentView`, re-ejecutará `renderAdventureView()`, `renderFinView(...)` / `renderCelebrationSurface()` o la actualización de textos de `inicio` sin modificar `sessionRecovery.current`, `adventureAnswerStates`, `currentRound` ni `learningHistory`.
   - *Alternativa descartada:* Recargar la página o reiniciar el ciclo al cambiar de idioma. Se descarta porque viola la preservación de ID, posición, progreso e intentos.

4. **Estrategia de pruebas negativa, positiva y E2E local/staging**
   - *Decisión:* Incluir una prueba unitaria de contrato/regresión (incluyendo caso negativo sobre textos sin localizar o claves faltantes y caso positivo en los tres locales) y una prueba E2E en Chromium/Puppeteer (`tests/request-159-f01-adventure-i18n-e2e.test.js`) que recorra Aventura desde la entrada normal (`Jugar`), observe ayuda y reintento en `es-419`, `pt-BR` y `en-US`, y verifique el cambio de idioma en caliente conservando `cycleId`, progreso, posición e intentos, con soporte para `MULTIPLO_STAGING_URL` y red externa bloqueada en modo local.

## Risks / Trade-offs

- **Paridad estricta de catálogos en pruebas existentes** → Todas las claves nuevas se agregan simultáneamente en `MESSAGE_INVENTORY`, `CONTRACT_INVENTORY_KEYS`, `BASE_CATALOG`, `PT_BR_CATALOG` y `EN_US_CATALOG`, validando con `tests/i18n-contract.test.js`, `tests/request-67-portuguese-editorial.test.js` y `tests/request-68-english-editorial.test.js`.
- **Regresión en textos esperados por pruebas E2E en español** → Se conservan las redacciones equivalentes en `es-419` para botones, fases y retroalimentación existentes y se re-ejecutan las suites E2E de `#148`, `#150` y `adventure-orchestration`.
- **Textos de `payload.guidance` o `payload.explanation` generados en módulos puros** → Cuando un payload trae texto o clave editorial (como `guidanceKey` en B10 o descripciones de relación/grado en memoria y sumas), la UI resolverá la clave i18n parametrizada correspondiente en lugar de imprimir cadenas fijas en español.
