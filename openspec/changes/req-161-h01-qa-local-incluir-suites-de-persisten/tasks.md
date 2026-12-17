# Tasks

## 1. Prueba contractual negativa (pre-cambio)

- [x] 1.1 Crear `tests/request-161-h01-qa-local.test.js` verificando que `package.json` (`test:unit` y `test:e2e`) incluye los archivos existentes de #81 y #82–#86, que un fallo en un archivo incluido propaga código de salida distinto de cero y que la documentación separa pruebas sintéticas con fixtures de la aceptación real de voz y tres recorridos reales; ejecutarla antes de editar `package.json` y `docs/` para confirmar que falla (prueba negativa).

## 2. Inclusión de suites #81 y #84–#86 en `package.json`

- [x] 2.1 Actualizar `test:unit` en `package.json` para incluir `tests/request-81-persistence-privacy.test.js`, `tests/request-84-qa.test.js`, `tests/request-85-qa.test.js`, `tests/request-86-qa.test.js` y `tests/request-161-h01-qa-local.test.js` junto a `tests/request-82-qa.test.js` y `tests/request-83-qa.test.js`, y verificar mediante `node --test` que el log lista explícitamente cada archivo.
- [x] 2.2 Actualizar `test:e2e` en `package.json` para incluir `tests/request-81-persistence-privacy-e2e.test.js`, `tests/request-84-qa-e2e.test.js`, `tests/request-85-qa-e2e.test.js` y `tests/request-86-qa-e2e.test.js` junto a `tests/request-82-qa-e2e.test.js` y `tests/request-83-qa-e2e.test.js` manteniendo `--test-concurrency=1`, y verificar que los archivos quedan identificados en la salida de ejecución.

## 3. Separación documental de pruebas sintéticas y aceptación del artefacto real

- [x] 3.1 Actualizar `docs/QUALITY_AND_VALIDATION.md` para separar explícitamente las pruebas sintéticas basadas en fixtures/mocks (#81 y #82–#86 en `test:unit` y `test:e2e`) de la aceptación del artefacto real (voz real y tres recorridos reales), indicando expresamente que un fixture en verde es una prueba sintética y no emite dictamen de aceptación real.
- [x] 3.2 Actualizar `docs/TRACEABILITY.md` para reflejar la inclusión de #81 y #84–#86 en `npm run test:unit` / `npm run test:e2e`, la trazabilidad de Request #161 (`H-QA-02`, `H-QA-03`) y la distinción explícita entre evidencia sintética con fixtures y aceptación real del artefacto.

## 4. Verificación positiva y límites de alcance

- [x] 4.1 Ejecutar `node --test tests/request-161-h01-qa-local.test.js`, `npm run test:unit` y `npm run test:e2e` en local (Chromium/Puppeteer con red externa bloqueada, sin solicitudes a GitHub Pages ni a `https://api.pilopia.com`) y comprobar que todos los archivos de #81 y #82–#86 aparecen en el log y pasan (prueba positiva), registrando SHA, comandos y resultados.
- [x] 4.2 Verificar mediante `git diff --stat` que ningún archivo bajo `.github/workflows/` fue modificado y validar el cambio con `openspec validate "req-161-h01-qa-local-incluir-suites-de-persisten" --strict`.
