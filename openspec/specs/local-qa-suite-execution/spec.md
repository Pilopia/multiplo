# local-qa-suite-execution Specification

## Purpose

Define la inclusión obligatoria de las suites existentes de persistencia/privacidad (#81) y de QA/aceptación trilingüe (#82–#86) en la ejecución común local (`npm run test:unit` y `npm run test:e2e`), garantizando trazabilidad en logs, propagación de fallos y separación explícita entre pruebas sintéticas con fixtures y aceptación del artefacto real.

## Requirements

### Requirement: Las suites comunes unitarias y E2E incluyen #81 y #82–#86 con trazabilidad y propagación de fallos
Los scripts `test:unit` y `test:e2e` en `package.json` SHALL incluir explícitamente los archivos de pruebas existentes de #81 (`tests/request-81-persistence-privacy.test.js` y `tests/request-81-persistence-privacy-e2e.test.js`) y #84–#86 (`tests/request-84-qa.test.js`, `tests/request-85-qa.test.js`, `tests/request-86-qa.test.js` y sus correspondientes `*-e2e.test.js`) además de los archivos ya presentes de #82–#83, ejecutando las pruebas E2E secuencialmente (`--test-concurrency=1`), identificando cada archivo en el log de ejecución y propagando cualquier fallo con código de salida distinto de cero.

#### Scenario: Comportamiento principal en suites unitarias y E2E generales
- **GIVEN** las suites unitarias (`npm run test:unit`) y E2E generales (`npm run test:e2e`) definidas en `package.json`
- **WHEN** se ejecutan localmente con red externa bloqueada
- **THEN** el log de salida identifica explícitamente los archivos de #81 y #82–#86 correspondientes y cualquier fallo en alguno de ellos propaga un código de salida distinto de cero sin quedar silenciado

#### Scenario: Prueba negativa previa detecta ausencia de #81 o #84–#86
- **GIVEN** una configuración de `package.json` que omite alguno de los archivos de #81 o #84–#86 en `test:unit` o `test:e2e`
- **WHEN** se ejecuta la verificación contractual de Request #161
- **THEN** la prueba negativa falla señalando explícitamente qué archivo o suite falta en la ejecución común

### Requirement: Separación explícita entre pruebas sintéticas con fixtures y aceptación del artefacto real
La documentación de calidad y trazabilidad (`docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md`), así como los reportes de ejecución de suites basadas en fixtures (#81 y #82–#86), SHALL distinguir explícitamente entre pruebas sintéticas (fixtures, mocks locales y red bloqueada) y la aceptación del artefacto real (experiencia audible/voz real y tres recorridos reales en navegador), y SHALL prohibir presentar un fixture en verde como emisión de dictamen de aceptación real.

#### Scenario: Regresión o límite de alcance cuando pasan tests con fixtures
- **GIVEN** que los tests unitarios y E2E con fixtures de #81 y #82–#86 pasan en local
- **WHEN** se genera o documenta el resultado de la ejecución
- **THEN** el resultado se reporta explícitamente como prueba sintética y no se presenta como emisión de dictamen ni como aceptación de voz o de tres recorridos reales

### Requirement: Alcance acotado sin alterar GitHub Actions ni infraestructura
La implementación de Request #161 SHALL limitarse a `package.json`, documentación (`docs/QUALITY_AND_VALIDATION.md`, `docs/TRACEABILITY.md`) y pruebas locales del repositorio, y SHALL conservar intactos los workflows de GitHub Actions (`.github/workflows/*`), sin desplegar ni habilitar envíos reales.

#### Scenario: Preservación de workflows de GitHub Actions
- **GIVEN** el repositorio con sus workflows actuales en `.github/workflows/`
- **WHEN** se aplica el cambio de Request #161
- **THEN** ningún archivo bajo `.github/workflows/` es modificado y la ejecución local opera sin llamadas a red externa ni a producción
