# Design

## Context

Véase `proposal.md` para la motivación (`H-QA-02` y `H-QA-03`). Actualmente:
- `package.json` define `test:unit` y `test:e2e` incluyendo `tests/request-82-qa*.test.js` y `tests/request-83-qa*.test.js`, pero omite los archivos existentes de #81 (`tests/request-81-persistence-privacy.test.js`, `tests/request-81-persistence-privacy-e2e.test.js`) y #84–#86 (`tests/request-84-qa*.test.js`, `tests/request-85-qa*.test.js`, `tests/request-86-qa*.test.js`).
- Cada archivo ya cuenta con scripts individuales (`test:req81:unit`, `test:req81:e2e`, `test:req84:unit`, `test:req84:e2e`, `test:req85:unit`, `test:req85:e2e`, `test:req86:unit`, `test:req86:e2e`), pero no participan en la corrida común `npm run test:unit` / `npm run test:e2e`.
- Las suites #81 y #82–#86 operan con fixtures sintéticos, mocks locales y red externa bloqueada; la documentación debe separar explícitamente ese alcance sintético de la aceptación del artefacto real (voz real y tres recorridos reales).

## Goals / Non-Goals

**Goals:**
- Incorporar directamente los archivos existentes de #81 y #84–#86 a los comandos `test:unit` y `test:e2e` en `package.json`, preservando `--test-concurrency=1` en `test:e2e` y la propagación natural de fallos de `node --test`.
- Documentar de forma inequívoca en `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md` la frontera entre pruebas sintéticas con fixtures y aceptación del artefacto real (voz y tres recorridos reales), prohibiendo presentar un fixture como emisión de dictamen.
- Proveer una prueba contractual (`tests/request-161-h01-qa-local.test.js`) con verificación negativa previa al cambio y positiva posterior, más verificación de propagación de fallos y separación sintético/real.

**Non-Goals:**
- Modificar `.github/workflows/*` (GitHub Actions permanece sin cambios).
- Modificar `test:e2e:staging` (las suites #81 y #84–#86 no dependen de `MULTIPLO_STAGING_URL` y se ejecutan en servidor local con red externa bloqueada).
- Reescribir la lógica interna de los fixtures de #81–#86 ni emitir dictámenes reales de voz o recorridos desde fixtures.

## Decisions

1. **Inclusión explícita de archivos en `package.json` (`test:unit` y `test:e2e`)**
   - *Decisión:* Añadir `tests/request-81-persistence-privacy.test.js`, `tests/request-84-qa.test.js`, `tests/request-85-qa.test.js` y `tests/request-86-qa.test.js` al script `test:unit`, y `tests/request-81-persistence-privacy-e2e.test.js`, `tests/request-84-qa-e2e.test.js`, `tests/request-85-qa-e2e.test.js` y `tests/request-86-qa-e2e.test.js` al script `test:e2e`, manteniendo la invocación directa con `node --test` (y `--test-concurrency=1` para `test:e2e`).
   - *Alternativa descartada:* Encadenar `npm run test:req81:unit && ...` con múltiples subprocesos npm, porque `node --test` con la lista explícita de archivos reporta todos los archivos en un único log estructurado, mantiene la trazabilidad por archivo y propaga el código de salida distinto de cero ante cualquier fallo.

2. **Separación documental explícita entre pruebas sintéticas y aceptación del artefacto real**
   - *Decisión:* Añadir una sección dedicada en `docs/QUALITY_AND_VALIDATION.md` y actualizar `docs/TRACEABILITY.md` para clasificar las suites #81 y #82–#86 dentro de `test:unit` / `test:e2e` como **pruebas sintéticas con fixtures y mocks locales**, aclarando que su aprobación no constituye emisión de dictamen ni sustituye la aceptación de voz real ni los tres recorridos reales sobre el artefacto.
   - *Alternativa descartada:* Dejar notas dispersas solo en comentarios de tests, lo cual no resuelve el hallazgo `H-QA-03` en la documentación de calidad y trazabilidad.

3. **Prueba negativa y positiva para Request #161**
   - *Decisión:* Crear `tests/request-161-h01-qa-local.test.js` (e incluirlo en `test:unit`) para validar:
     - Que `package.json` contiene todos los archivos unitarios y E2E de #81 y #82–#86 en `test:unit` y `test:e2e`.
     - Que `node --test` propaga código de salida distinto de cero cuando un archivo incluido falla.
     - Que `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md` separan explícitamente pruebas sintéticas con fixtures de aceptación de voz y tres recorridos reales sin presentar fixtures como dictamen.
     - Que ningún archivo de `.github/workflows/` fue modificado.
   - Antes de aplicar los cambios en `package.json` y `docs/`, esta prueba falla (caso negativo); tras aplicarlos, pasa (caso positivo).

## Risks / Trade-offs

- [Tiempo total de `npm run test:e2e` al sumar 4 archivos E2E con Chromium] → Los 4 archivos (`request-81`, `request-84`, `request-85`, `request-86`) ya existen, usan servidor local y red bloqueada, y corren secuencialmente con `--test-concurrency=1` para evitar contención de puertos o recursos.
- [Confusión entre suites sintéticas en `test:unit`/`test:e2e` y aceptación real] → Mitigado explícitamente en `docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md` y en la aserción contractual de `tests/request-161-h01-qa-local.test.js`.
