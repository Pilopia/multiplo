# Design

## Context

Ver `proposal.md` para la motivación y alcance de Request #162 (H02).
En el repositorio existen suites E2E previas con Chromium/Puppeteer (`puppeteer-core` + `tests/chrome-executable.js`) que ya soportan `MULTIPLO_STAGING_URL` y se ejecutan en `.github/workflows/deploy.yaml` mediante `npm run test:e2e:staging`. Sin embargo, la cobertura de Aventura está fragmentada por issue (#149, #150, #151, #152, #159, #160) y falta una prueba de caja negra integrada que recorra desde `Inicio`/`Jugar` las tres fases, los tres viewports (`360×800`, `768×1024`, `1280×800`), la navegación por teclado con foco y nombres accesibles, y la recuperación tras recarga sin usar atajos de módulos internos.

## Goals / Non-Goals

**Goals:**
- Implementar `tests/request-162-h02-e2e.test.js` como prueba E2E de caja negra real desde `Inicio`/`Jugar` usando exclusivamente acciones visibles del navegador (clics, teclado, selección de opciones/controles) y datos sintéticos reproducibles.
- Verificar en un solo contrato los hallazgos H-UX-01, H-UX-03, H-UX-04, H-PERSIST-01 y H-QA-04:
  - Entrada infantil clara y separada del área adulta (`Inicio` → `Jugar`).
  - Recorrido por `calentamiento`, `entrenamiento` y `estiramiento`: responder, fallar, reintentar, usar ayuda, omitir solo reto opcional y recargar estado parcial sin duplicar evidencia.
  - Tres viewports (`360×800`, `768×1024`, `1280×800`) sin `scrollWidth > innerWidth` y con controles visibles.
  - Navegación por teclado con `document.activeElement` observable, foco visible y nombre accesible (`aria-label` / texto / `title` / `alt` según rol) en controles esenciales.
- Parametrizar `MULTIPLO_STAGING_URL` (y `http://192.168.0.194:8104` vía `window.__MULTIPLO_API_BASE_URL` / cuentas sintéticas `MULTIPLO_STAGING_*` si se ejercita identidad/progreso) e integrar la suite en `package.json` (`test:req162:unit`, `test:req162:e2e`, `test:req162:e2e:staging`, `test:unit`, `test:e2e`, `test:e2e:staging`).
- Generar capturas locales en directorio temporal (`os.tmpdir()`) con hash SHA-256 y diagnóstico `NO APTO` en caso de fallo.

**Non-Goals:**
- No modificar el código de producción de la aplicación salvo que durante la verificación E2E se descubra un defecto real bloqueante en las dependencias (#149–#160) que impida cumplir el contrato H02.
- No modificar `.github/workflows/*`, infraestructura, Dockerfiles, DNS, GitHub Pages ni `pilopia-api`.
- No ejecutar pruebas contra `http://192.168.0.194:8101` antes del merge de PR1.

## Decisions

1. **Caja negra estricta sin inyección de estado para simular gestos del niño**
   - *Decisión*: El flujo principal inicia en `/` (`Inicio`), pulsa el botón visible de jugar/aventura y ejecuta respuestas, errores, reintentos, ayuda, omisión de reto y recarga mediante interacción real de Puppeteer (`page.click`, `page.keyboard.press`, `page.select`), leyendo únicamente el DOM visible (y `localStorage` solo para verificar que la recarga no duplicó registros, o sin llamar a `window.__multiploApp.startAdventure` ni a validadores internos para avanzar).
   - *Alternativa considerada*: Inyectar fixtures de `generateAdventurePlan` en `localStorage` como en `request-152-d01-e2e.test.js`. Se descarta como ruta principal porque Request #162 exige explícitamente no reemplazar gestos por llamadas a módulos y entrar desde `Inicio`/`Jugar`.

2. **Política dual de interceptación de red (pre-PR1 vs. staging)**
   - *Decisión*:
     - Sin `MULTIPLO_STAGING_URL`: se levanta servidor HTTP estático local del worktree (`127.0.0.1:<ephemeral>`), se permiten peticiones al origen local y `data:`/`blob:`, se abortan fuentes externas (`fonts.googleapis.com`, `fonts.gstatic.com`) y se registra como fallo cualquier intento hacia GitHub Pages, `https://api.pilopia.com` o `192.168.0.194`.
     - Con `MULTIPLO_STAGING_URL`: se navega `MULTIPLO_STAGING_URL`, se permiten únicamente `MULTIPLO_STAGING_URL` (y `http://192.168.0.194:8104` cuando aplique identidad/progreso) y `data:`/`blob:`, y se registra como fallo cualquier solicitud hacia `localhost`, `127.0.0.1`, GitHub Pages o `https://api.pilopia.com`.
   - *Razón*: Garantiza el cumplimiento estricto de la regla pre-PR1 y post-PR1 en el mismo archivo de prueba sin modificar `.github/workflows/deploy.yaml` (que ya invoca `npm run test:e2e:staging` con `MULTIPLO_STAGING_URL: http://192.168.0.194:8101`).

3. **Prueba negativa determinista incluida en la suite**
   - *Decisión*: Incluir una prueba negativa en `tests/request-162-h02.test.js` (contrato unitario de reglas H02: detección de overflow, foco/nombre accesible faltante, tráfico prohibido y registro en `package.json`) y en `tests/request-162-h02-e2e.test.js` (verificación negativa en navegador de que una actividad obligatoria no permite omisión ni avance sin respuesta válida y que una solicitud prohibida es rechazada).
   - *Razón*: Cumple el requisito de entrega de contar con prueba negativa y positiva reproducibles en local y en CI.

## Risks / Trade-offs

- [Determinismo de fases en Aventura] → La duración o número de actividades por fase depende de la configuración de Aventura; la prueba usará el recorrido real desde `Inicio`/`Jugar` resolviendo dinámicamente los prompts visibles de cada fase hasta completar calentamiento, entrenamiento (incluyendo reto opcional omitible) y estiramiento, con timeouts acotados para evitar cuelgues en CI.
- [Variabilidad de red en staging LAN] → `e2e-staging` corre en el runner self-hosted de la LAN; bloquear `localhost`, Pages y API de producción mediante `page.setRequestInterception(true)` evita falsos positivos por recursos externos.
