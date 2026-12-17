# Proposal

## Why

Las entregas previas de QA (`#161` H01, `#162` H02 y `#163` H03) cubrieron la inclusión de suites locales, el recorrido infantil de Aventura y la validación de audio por separado, pero aún falta un gate unificado de aceptación integral que emita **tres dictámenes independientes por idioma (`es-419`, `pt-BR`, `en-US`) y un dictamen global** ligados al mismo SHA candidato del frontend y al SHA/versión real de Pilopia API staging. Sin esta matriz `criterio → prueba → evidencia → dictamen` sobre las nueve combinaciones de perfil e idioma (`niño`, `familia`, `colegio` × `es-419`, `pt-BR`, `en-US`), no es posible certificar de forma auditable ni bloquear automáticamente una promoción cuando falte una combinación, una ruta real de staging o exista tráfico hacia producción.

## What Changes

- Se introduce un evaluador/consolidador determinista de dictámenes de aceptación (`tests/request-164-h04-acceptance-helpers.js`) que construye la matriz `criterio → prueba → evidencia → dictamen` para el candidato exacto, exige las nueve combinaciones (`niño`, `familia`, `colegio` × `es-419`, `pt-BR`, `en-US`), verifica la coherencia de SHA del frontend y del servidor API staging, valida la ausencia de tráfico hacia `localhost` (en modo staging), GitHub Pages o `https://api.pilopia.com`, y propaga `NO APTO` / `BLOQUEADO` ante cualquier fallo, ruta indisponible, sustitución por mocks en staging o desajuste de candidato.
- Se agregan pruebas unitarias/de contrato (`tests/request-164-h04-acceptance.test.js`) con al menos una prueba negativa reproducible (fallo por combinación faltante, SHA distinto, tráfico prohibido o ruta staging `404`/indisponible) y pruebas positivas de emisión de los tres dictámenes por locale y el dictamen global.
- Se agrega una suite E2E en Chromium/Puppeteer (`tests/request-164-h04-acceptance-e2e.test.js`) que recorre desde la entrada normal de UI las nueve combinaciones (`niño` invitado/infantil, `familia` y `colegio` con alumno sintético en `es-419`, `pt-BR` y `en-US`), captura evidencias visuales con SHA-256 en `os.tmpdir()` y registra comandos, entorno y aislamiento de red:
  - En ejecución pre-PR1 (`env -u MULTIPLO_STAGING_URL`), corre contra el servidor local del worktree y un servidor API sintético local inyectado vía `window.__MULTIPLO_API_BASE_URL`, con red externa y `192.168.0.194` bloqueados.
  - En ejecución post-PR1 (`e2e-staging` con `MULTIPLO_STAGING_URL=http://192.168.0.194:8101`), apunta a `http://192.168.0.194:8104` usando únicamente las cuentas sintéticas `MULTIPLO_STAGING_FAMILY_*` y `MULTIPLO_STAGING_SCHOOL_*` (`docs/staging-test-accounts.md`), comprueba `/api/v1/health/ready` y cada ruta real necesaria sin sustituir rutas faltantes con mocks, y registra `SHA` del frontend y versión/SHA de API staging.
- Se integran los scripts `test:req164:unit`, `test:req164:e2e` y `test:req164:e2e:staging` en `package.json`, así como la inclusión de `tests/request-164-h04-acceptance.test.js` en `test:unit` y `tests/request-164-h04-acceptance-e2e.test.js` en `test:e2e`. En staging, `tests/request-164-h04-acceptance-e2e.test.js` no se integra en `test:e2e:staging` y solo se ejecuta mediante el script explícito `test:req164:e2e:staging`.
- Se documenta en `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md` la matriz `criterio → prueba → evidencia → dictamen` para `#164` (`H-QA-01`, `H-QA-03`, `H-PROCESO-01`), la trazabilidad a dependencias (`#153`, `#154`, `#155`, `#161`, `#162`, `#163`) y la evidencia cruzada de servidor (`Pilopia/pilopia-api#62`, `#63`, `#64`, `#65`).

## Capabilities

### New Capabilities
- `trilingual-acceptance-verdict-qa`: Matriz de aceptación `criterio → prueba → evidencia → dictamen` sobre las nueve combinaciones (`niño`, `familia`, `colegio` × `es-419`, `pt-BR`, `en-US`), emisión de tres dictámenes por idioma y un dictamen global ligado al SHA candidato del frontend y al SHA/versión de API staging, verificación de rutas reales de staging sin sustitución por mocks en staging, y aislamiento pre-PR1 vs. `MULTIPLO_STAGING_URL`.

### Modified Capabilities
<!-- Sin cambios de requisitos en capacidades existentes; reutiliza y referencia las dependencias #153, #154, #155, #161, #162 y #163 sin modificarlas. -->

## Impact

- **Archivos de prueba y helpers nuevos:** `tests/request-164-h04-acceptance-helpers.js`, `tests/request-164-h04-acceptance.test.js`, `tests/request-164-h04-acceptance-e2e.test.js`.
- **Scripts de prueba:** `package.json` (`test:req164:unit`, `test:req164:e2e`, `test:req164:e2e:staging`, `test:unit`, `test:e2e`; sin incluir `tests/request-164-h04-acceptance-e2e.test.js` en `test:e2e:staging`).
- **Documentación de calidad y trazabilidad:** `docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md`.
- **Sin cambios en infraestructura ni workflows:** No modifica `.github/workflows/*`, GitHub Pages, DNS, proxy ni `pilopia-api`; no habilita datos infantiles reales ni despliega manualmente.
