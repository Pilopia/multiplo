# Design

## Context

Ver [proposal.md](proposal.md) para la motivación. El repositorio ya cuenta con suites por hallazgo (`#161` H01 para inclusión en `test:unit`/`test:e2e`, `#162` H02 para recorrido infantil/accesibilidad/responsive en Aventura y `#163` H03 para paquete único y audio audible), además de `js/app.js` que lee `window.__MULTIPLO_API_BASE_URL || 'https://api.pilopia.com'` para enrutar `auth-api.js` y `progress-sync.js`. Asimismo, `.github/workflows/deploy.yaml` ejecuta `npm run test:e2e:staging` en el job `e2e-staging` contra `MULTIPLO_STAGING_URL=http://192.168.0.194:8101`, y `docs/staging-test-accounts.md` documenta las cuentas sintéticas `staging_familia` y `staging_colegio` en `http://192.168.0.194:8104`.

## Goals / Non-Goals

**Goals:**
- Proveer una función pura y determinista de consolidación (`evaluateAcceptanceVerdicts`) en `tests/request-164-h04-acceptance-helpers.js` que genere la matriz `criterio → prueba → evidencia → dictamen` y emita los tres dictámenes por idioma (`es-419`, `pt-BR`, `en-US`) y el dictamen global para el mismo SHA candidato.
- Reutilizar la clasificación de red de `tests/request-162-h02-helpers.js` (`classifyNetworkRequest`, `STAGING_API_ORIGIN`) para garantizar aislamiento estricto pre-PR1 (local) vs. post-PR1 (`staging`).
- Proveer una prueba E2E de caja negra en Chromium (`tests/request-164-h04-acceptance-e2e.test.js`) que recorra las nueve combinaciones (`niño`, `familia`, `colegio` × `es-419`, `pt-BR`, `en-US`) desde la entrada normal de UI, guardando capturas con SHA-256 en `os.tmpdir()`.
- Soportar ejecución pre-PR1 con un servidor HTTP API sintético local (`127.0.0.1`) inyectado por `window.__MULTIPLO_API_BASE_URL` y ejecución post-PR1 contra `MULTIPLO_STAGING_URL` + `http://192.168.0.194:8104` usando credenciales de entorno `MULTIPLO_STAGING_FAMILY_*` y `MULTIPLO_STAGING_SCHOOL_*`.

**Non-Goals:**
- No modificar `.github/workflows/deploy.yaml`, GitHub Pages, DNS, proxy ni código backend de `pilopia-api`.
- No habilitar tratamiento de datos infantiles reales ni usar cuentas fuera de `docs/staging-test-accounts.md`.
- No ejecutar pruebas contra `http://192.168.0.194:8101` ni `http://192.168.0.194:8104` durante `Apply` / `Verify` antes del merge de PR1.
- No sustituir rutas ausentes o fallidas en staging con mocks; si una ruta real falta en staging, el resultado debe ser `NO APTO` / `BLOQUEADO`.

## Decisions

1. **Evaluador puro y desacoplado de red (`tests/request-164-h04-acceptance-helpers.js`)**
   - *Decisión:* Separar la lógica de evaluación de la matriz de 9 combinaciones, coherencia de SHA, verificación de rutas de API y reglas de propagación `NO APTO` / `BLOQUEADO` en funciones puras exportadas, probadas directamente por `tests/request-164-h04-acceptance.test.js`.
   - *Alternativa considerada:* Incrustar la lógica dentro del archivo E2E. Se descartó porque impediría probar de forma rápida y determinista las pruebas negativas (desajuste de SHA, ruta `404` tras health `200`, combinación faltante, tráfico a producción).

2. **Inyección de `window.__MULTIPLO_API_BASE_URL` sin alterar código productivo**
   - *Decisión:* `js/app.js` ya soporta `window.__MULTIPLO_API_BASE_URL`. En la prueba E2E (`tests/request-164-h04-acceptance-e2e.test.js`), mediante `page.evaluateOnNewDocument`, en modo local pre-PR1 se inyecta la URL del servidor sintético local (`http://127.0.0.1:<port>`) y en modo staging (`MULTIPLO_STAGING_URL`) se inyecta `process.env.MULTIPLO_STAGING_API_URL || 'http://192.168.0.194:8104'`.
   - *Alternativa considerada:* Modificar `js/auth-api.js` para detectar hostnames. Se descartó para no tocar código productivo de autenticación y respetar el principio de caja negra.

3. **Comportamiento explícito en `e2e-staging` ante rutas o credenciales faltantes**
   - *Decisión:* En modo `staging` (`MULTIPLO_STAGING_URL` definida), antes de correr los flujos de `familia` y `colegio`, la suite verifica `/api/v1/health/ready` y las rutas reales requeridas (`/api/v1/auth/csrf`, `/api/v1/auth/child`, `/api/v1/profiles`, etc., o los endpoints configurados en el contrato). Si alguna ruta requerida responde `404`/error o faltan los secrets `MULTIPLO_STAGING_*` en el entorno staging, la suite falla explícitamente emitiendo `NO APTO` / `BLOQUEADO` sin recurrir a mocks.
   - *Alternativa considerada:* Hacer skip silencioso si faltan credenciales o rutas en staging. Se descartó porque el requisito exige explícitamente `NO APTO / BLOQUEADO` cuando falte cualquier ruta o combinación.

4. **Integración en `package.json` siguiendo el patrón de H01–H03**
   - *Decisión:* Añadir `test:req164:unit`, `test:req164:e2e` (con `env -u MULTIPLO_STAGING_URL`), `test:req164:e2e:staging` (exigiendo `MULTIPLO_STAGING_URL`), agregar `tests/request-164-h04-acceptance.test.js` a `test:unit` y `tests/request-164-h04-acceptance-e2e.test.js` a `test:e2e`. `tests/request-164-h04-acceptance-e2e.test.js` queda excluida de `test:e2e:staging` y solo se ejecuta mediante `test:req164:e2e:staging`.

## Risks / Trade-offs

- **Cambio en contratos o rutas de `pilopia-api` staging** → Mitigación: consultar `/api/v1/health/ready` y registrar en el informe el SHA/versión del servidor junto con cada ruta verificada, fallando con diagnóstico explícito (`BLOQUEADO`) si alguna responde `404`.
- **Variabilidad en texto de UI entre locales (`es-419`, `pt-BR`, `en-US`)** → Mitigación: reutilizar los selectores estables del DOM (`#language-selector-header select.language-selector`, `#btn-save-progress`, `#btn-start-game`, `#btn-adventure-start`, `#identity-surface`, `#view-aventura`) y verificar `document.documentElement.lang` junto con el texto localizado.
- **Tiempo de ejecución secuencial en `test:e2e`** → Mitigación: mantener las 9 combinaciones en una única sesión de navegador reutilizable con limpieza de almacenamiento (`localStorage`/`sessionStorage`) entre perfiles para mantener la ejecución rápida y determinista.
