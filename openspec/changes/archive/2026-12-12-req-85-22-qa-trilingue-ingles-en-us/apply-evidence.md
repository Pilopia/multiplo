# Evidencia Apply — Request #85

## Identidad y precondición

- Change: `req-85-22-qa-trilingue-ingles-en-us`
- Repositorio/worktree: `Pilopia/multiplo`, `request-85-22-qa-trilingue-ingles-en-us`
- Candidato Apply: SHA final pendiente de consolidación posterior a Apply; no se usa evidencia publicada.
- Dependencia FIFO #84: merge de implementación `968f97d`, merge de cierre/documentación `c431da3`.
- Alcance: únicamente QA local de `en-US` sobre el fragmento autorizado de #61.
- Entorno: Node/Chromium local, datos sintéticos, red externa bloqueada.

## Implementación

- `tests/fixtures/request-85-qa.js`: dependencia, censo exclusivo, fixtures positivos/negativos, aislamiento sintético, validación matemática, diagnósticos de audio y mock de red.
- `tests/request-85-qa.test.js`: unitarias de contrato inglés, mezcla, `audio_id`, fases, familias, invitado, perfiles aislados, fuentes independientes e inventario no recontado.
- `tests/request-85-qa-e2e.test.js`: Chromium local real en 360/768/1280, teclado/toque, foco, árbol DOM accesible, continuidad, mute/offline/autoplay, capturas locales y ausencia de tráfico externo.
- `docs/TRACEABILITY.md`: trazabilidad, Gherkin y límites de evidencia de #85.
- `package.json`: scripts `test:req85:unit` y `test:req85:e2e`.

## Comandos y resultados reales

| Comando | Resultado |
|---|---|
| `npm run test:req85:unit` | PASS, 6/6, exit 0 |
| `npm run test:req85:e2e` | PASS, 2/2, exit 0 |
| `npm test` | PASS, 410 tests: 375 pass, 35 skip, 0 fail, exit 0 |
| `openspec validate --changes "req-85-22-qa-trilingue-ingles-en-us" --json` | PASS, 1/1 Change válido, exit 0 |

## Cobertura reproducible

- Locale ejecutado: únicamente `en-US`; `es-419` y `pt-BR` están explícitamente excluidos del censo.
- Semilla E2E: `request-85-en-US`.
- Viewports: `360×800` móvil/táctil, `768×1024` tablet/táctil y `1280×800` escritorio.
- Se verificaron invitado, marca visible Múltiplo, enlace exacto de familias, `lang`, fases, foco, controles accesibles, teclado/toque, overflow y continuidad sin audio.
- Capturas reproducibles del entorno local: `/tmp/multiplo-request-85-mobile-360.png`, `/tmp/multiplo-request-85-tablet-768.png`, `/tmp/multiplo-request-85-desktop-1280.png`.
- Fixtures: catálogo i18n local, un registro TSV sintético y un registro MP3 sintético, mantenidos como fuentes independientes.
- Red: solicitudes externas abortadas; no hubo tráfico a sitios públicos, API, TSV o Drive.

## Dictamen independiente

**APTO para la QA local automatizable de #85 (`en-US`).** Las 6 unitarias, 2 E2E Chromium y la regresión completa pasan con exit 0; OpenSpec valida el Change. El dictamen se limita a la evidencia local sintética descrita aquí. No certifica aprendizaje, producción, despliegue, transporte audible real, lector/dispositivo físico u observación infantil.

No se descargan, reimportan, producen, sintetizan, transcriben, sustituyen ni vuelven a contar los 1.923 MP3. Hash, bytes, formato y decodificación reales permanecen delegados a #75–78. No se modifican Pages, DNS, proxy, workflows, API, infraestructura, otros repositorios, mini me ni #11.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]
