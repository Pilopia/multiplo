# Nota de implementación y evidencia de Apply

## Inventario (Request #3)

- Inicio, navegación y cuatro vistas: `index.html`, `js/app.js`.
- Progresión invitada: `js/progression.js`, claves `multiplo_progression_v1` y `multiplo_failed_operations`.
- Historial local: `js/learning-history.js`, clave `multiplo_learning_history_v1`.
- Pruebas de navegador local: `tests/*-e2e.test.js` con Puppeteer/Chromium.
- Frontera nueva, sin backend propio ni cambios de Pages: `js/auth-api.js`, `js/auth-context.js`, `js/auth-session.js`, `js/auth-feedback.js`, superficie en `index.html`.

El flujo `Jugar gratis` no crea sesión ni llama autenticación. La superficie opcional contiene las tres entradas aprobadas. La API usa transporte y base URL inyectables; los tests solo usan fixtures/mocks locales.

## Evidencia ejecutada

| Comando | Resultado |
|---|---|
| `node --test tests/auth-unit.test.js` | PASS, exit 0, 4 tests |
| `npm ci` en `/tmp/multiplo-request3-ci.Yb60f3` con `package-lock.json` | PASS, exit 0; instalación aislada completada sin tocar el symlink `node_modules` del worktree |
| `npm run test:e2e` | PASS, exit 0, suites E2E existentes |
| `npm test` | PASS, exit 0, 87 aprobadas, 33 omitidas, 0 fallidas |
| `npm run prepare:fola` | PASS, exit 0, 490 clips, digest `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` |
| `npm run build:pages` | PASS, exit 0, allowlist `dist/pages` |

`assets/audio/fola/` y `dist/` son artefactos ignorados por diseño. No se consultó el repositorio histórico de Múltiplo ni se usó `--remote`.

La corrección de 3.2 añade lista adulta estricta, selección única, estado de lista vacía y enlace visible a familias. La corrección de 4.3 distingue 401, 403, 423, 429 y red desde la UI sin reintentos automáticos.

La validación estricta `openspec validate req-3-pilopia-m1-integrar-autenticacion-google --type change --strict --json` terminó PASS, exit 0. No se desplegó ni se usó `--remote`.
