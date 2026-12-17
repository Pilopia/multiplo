# Proposal

## Why

Actualmente `package.json` incluye en `npm run test:unit` y `npm run test:e2e` las suites de #82 y #83, pero deja fuera las suites existentes de persistencia/privacidad (#81) y de QA/aceptación trilingüe (#84–#86), lo que impide que la ejecución común detecte regresiones en esos frentes y propague fallos (`H-QA-02`). Además, la documentación de validación debe distinguir explícitamente entre pruebas sintéticas con fixtures y la aceptación del artefacto real (voz y recorridos reales), evitando presentar un fixture como emisión de dictamen (`H-QA-03`).

## What Changes

- Ajustar los scripts `test:unit` y `test:e2e` en `package.json` para incluir los archivos existentes de #81 (`tests/request-81-persistence-privacy.test.js`, `tests/request-81-persistence-privacy-e2e.test.js`) y #84–#86 (`tests/request-84-qa.test.js`, `tests/request-85-qa.test.js`, `tests/request-86-qa.test.js` y sus correspondientes `*-e2e.test.js`), además de los ya presentes de #82–#83, manteniendo la ejecución secuencial E2E (`--test-concurrency=1`) y la propagación de código de salida distinto de cero ante cualquier fallo.
- Actualizar la documentación de calidad y trazabilidad (`docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md`) para separar explícitamente las pruebas sintéticas basadas en fixtures/mocks de la aceptación del artefacto real (experiencia audible/voz real y tres recorridos reales en navegador), dejando constancia de que un fixture en verde es una prueba sintética y no equivale a emitir un dictamen de aceptación real.
- Agregar una prueba contractual para Request #161 (caso negativo previo al ajuste y caso positivo posterior) que verifique que `npm run test:unit` y `npm run test:e2e` listan y ejecutan los archivos de #81 y #82–#86, propagan fallos y que la documentación/reportes no presentan fixtures como dictamen de voz o de tres recorridos reales.
- **Fuera de alcance:** no modificar archivos de GitHub Actions (`.github/workflows/*`), no reescribir las suites existentes de #81–#86 más allá de lo necesario para su inclusión común, no activar envíos reales ni desplegar manualmente.

## Capabilities

### New Capabilities
- `local-qa-suite-execution`: Orquestación de la ejecución común de QA local (`npm run test:unit` y `npm run test:e2e`) incluyendo las suites #81 y #82–#86 con trazabilidad en log, propagación de fallos y separación explícita entre evidencia sintética con fixtures y dictamen de aceptación del artefacto real.

### Modified Capabilities

## Impact

- **Archivos modificados:** `package.json` (scripts `test:unit` y `test:e2e`), `docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md`.
- **Pruebas:** nueva suite contractual de verificación para Request #161 (prueba negativa previa al cambio y prueba positiva posterior) y ejecución completa de `npm run test:unit` y `npm run test:e2e` en entorno local con Chromium/Puppeteer y red externa bloqueada.
- **Sin cambios en:** `.github/workflows/*`, código de aplicación en `js/` o `index.html`, backend/API ni infraestructura de despliegue.
