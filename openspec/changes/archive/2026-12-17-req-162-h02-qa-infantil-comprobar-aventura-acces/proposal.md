# Proposal

## Why

Las dependencias de implementación de Aventura integrada (#149, #150, #151, #152, #159 y #160) ya cuentan con pruebas unitarias y de tramo, pero falta una verificación E2E de caja negra unificada que compruebe desde `Inicio`/`Jugar` las tres fases de Aventura, la accesibilidad por teclado, la recuperación tras recarga y el diseño responsive en los tres viewports objetivo, compatible con el ambiente privado de staging (`http://192.168.0.194:8101` y `http://192.168.0.194:8104`) sin usar atajos internos ni tráfico público.

## What Changes

- Añadir una suite E2E de caja negra (`tests/request-162-h02-e2e.test.js`) y su verificación contractual unitaria (`tests/request-162-h02.test.js`) para el recorrido infantil de Aventura desde `Inicio`/`Jugar`.
- Cubrir mediante controles visibles del navegador (sin llamadas directas a funciones o módulos internos para simular acciones del niño):
  - Las tres fases de Aventura (calentamiento, entrenamiento y estiramiento): responder, fallar, reintentar, usar ayuda, omitir únicamente retos opcionales y recargar estado parcial sin duplicación.
  - Verificación responsive sin desbordamiento horizontal en móvil (`360×800`), tablet (`768×1024`) y escritorio (`1280×800`).
  - Camino completo por teclado con foco observable y nombres accesibles en controles esenciales.
  - Prueba negativa reproducible (que falla ante desbordamiento, pérdida de foco, omisión indebida o tráfico no permitido) y prueba positiva con evidencias locales (capturas de pantalla y traza de comandos/SHA).
- Soportar `MULTIPLO_STAGING_URL` (y `http://192.168.0.194:8104` / cuentas sintéticas `MULTIPLO_STAGING_*` cuando el recorrido use identidad/progreso) e integrarse en `package.json` (`test:req162:unit`, `test:req162:e2e`, `test:req162:e2e:staging`, `test:unit`, `test:e2e`, `test:e2e:staging`) para que `e2e-staging` lo ejecute tras el merge a `main`, manteniendo ejecución estrictamente local contra el servidor del worktree antes de PR1.

## Capabilities

### New Capabilities
- `private-staging-adventure-qa`: Verificación E2E de caja negra del recorrido infantil de Aventura (tres fases, ayuda, omisión solo de reto, recuperación tras recarga, teclado, nombres accesibles y responsive en `360×800`, `768×1024` y `1280×800`), con soporte parametrizado para el ambiente privado de staging (`MULTIPLO_STAGING_URL` y API staging `192.168.0.194:8104`) y bloqueo de tráfico a GitHub Pages, API de producción y `localhost` en modo staging.

### Modified Capabilities
<!-- Ninguna capacidad existente cambia sus requisitos funcionales; esta entrega agrega verificación E2E de caja negra sobre capacidades ya implementadas. -->

## Impact

- `tests/request-162-h02-e2e.test.js` (nueva suite E2E de caja negra con Chromium/Puppeteer, soporte `MULTIPLO_STAGING_URL`, capturas y bloqueo de red no autorizada).
- `tests/request-162-h02.test.js` (pruebas unitarias/contractuales de la suite H02 y su registro en `package.json`).
- `package.json` (scripts `test:req162:unit`, `test:req162:e2e`, `test:req162:e2e:staging` e inclusión en `test:unit`, `test:e2e` y `test:e2e:staging`).
- `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md` (registro de cobertura H02 y trazabilidad a H-UX-01, H-UX-03, H-UX-04, H-PERSIST-01 y H-QA-04).
- Sin cambios en backend, infraestructura, DNS, GitHub Pages ni `.github/workflows/`.
