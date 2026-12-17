# Tasks

## 1. Suite contractual unitaria y prueba negativa H02

- [x] 1.1 Crear `tests/request-162-h02.test.js` con pruebas unitarias/contractuales que verifiquen el registro de los scripts H02 en `package.json`, el aislamiento de red (pre-PR1 local vs. `MULTIPLO_STAGING_URL`), las reglas de verificación de overflow, foco/nombre accesible y una prueba negativa que falle ante un contrato inválido; verificar ejecutando `node --test tests/request-162-h02.test.js`.

## 2. Suite E2E de caja negra (Aventura, accesibilidad, responsive y recuperación)

- [x] 2.1 Implementar `tests/request-162-h02-e2e.test.js` con Chromium/Puppeteer entrando desde `Inicio`/`Jugar` mediante acciones visibles del navegador (sin llamadas directas a módulos para simular gestos del niño) y cubriendo las tres fases (`calentamiento`, `entrenamiento` y `estiramiento`): responder, fallar, reintentar, usar ayuda, omitir únicamente un reto opcional y recargar estado parcial sin duplicar evidencia; verificar ejecutando `npm run test:req162:e2e`.
- [x] 2.2 Añadir en `tests/request-162-h02-e2e.test.js` la comprobación responsive en los tres viewports (`360×800`, `768×1024` y `1280×800`) sin desbordamiento horizontal y el recorrido completo por teclado con foco observable y nombres accesibles en controles esenciales, emitiendo diagnóstico `NO APTO` con captura de pantalla ante fallo y guardando evidencias visuales locales con SHA-256; verificar ejecutando `npm run test:req162:e2e`.
- [x] 2.3 Añadir en `tests/request-162-h02-e2e.test.js` la prueba negativa E2E (impedir omisión o avance inválido en actividad obligatoria y rechazar tráfico prohibido) y el soporte parametrizado de `MULTIPLO_STAGING_URL` (y `http://192.168.0.194:8104` / cuentas sintéticas `MULTIPLO_STAGING_*` si aplica identidad/progreso, bloqueando `localhost` en modo staging, GitHub Pages y `https://api.pilopia.com`); verificar en local con `env -u MULTIPLO_STAGING_URL node --test --test-concurrency=1 tests/request-162-h02-e2e.test.js`.

## 3. Integración en `package.json`, documentación y verificación local pre-PR1

- [x] 3.1 Registrar en `package.json` los scripts `test:req162:unit`, `test:req162:e2e`, `test:req162:e2e:staging` e incorporar las pruebas de Request #162 en `test:unit`, `test:e2e` y `test:e2e:staging` sin modificar `.github/workflows/*`; verificar con `npm run test:req162:unit` y `npm run test:req162:e2e`.
- [x] 3.2 Actualizar `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md` con la trazabilidad de Request #162 a `H-UX-01`, `H-UX-03`, `H-UX-04`, `H-PERSIST-01`, `H-QA-04` y dependencias `#149`–`#152`, `#159`–`#160`; verificar ejecutando `npm run test:unit` y `npm run test:e2e` en local con red externa bloqueada y registrando SHA, comandos, resultados y rutas de capturas.
