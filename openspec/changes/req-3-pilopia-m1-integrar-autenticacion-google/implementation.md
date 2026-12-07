# Nota de implementación y evidencia de Apply

## Inventario (Request #3)

- Inicio, navegación y cuatro vistas: `index.html`, `js/app.js`.
- Progresión invitada: `js/progression.js`, claves `multiplo_progression_v1` y `multiplo_failed_operations`.
- Historial local: `js/learning-history.js`, clave `multiplo_learning_history_v1`.
- Pruebas de navegador local: `tests/*-e2e.test.js` con Puppeteer/Chromium.
- Frontera nueva, sin backend propio ni cambios de Pages: `js/auth-api.js`, `js/auth-context.js`, `js/auth-session.js`, superficie en `index.html`.

El flujo `Jugar gratis` no crea sesión ni llama autenticación. La superficie opcional contiene las tres entradas aprobadas. La API usa transporte y base URL inyectables; los tests solo usan fixtures/mocks locales.

## Evidencia ejecutada

| Comando | Resultado |
|---|---|
| `node --test tests/auth-unit.test.js` | PASS, exit 0, 4 tests |
| `npm run test:e2e` | PASS, exit 0, suites E2E existentes |
| `npm run prepare:fola` | PASS, exit 0, 490 clips, digest `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` |
| `npm run build:pages` | PASS, exit 0, allowlist `dist/pages` |

`assets/audio/fola/` y `dist/` son artefactos ignorados por diseño. No se consultó el repositorio histórico de Múltiplo ni se usó `--remote`.
