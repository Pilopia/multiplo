# Evidencia Apply — Request #86

## Alcance

La aceptación consume las referencias locales de #83, #84 y #85 y añade únicamente comprobaciones transversales de locale, persistencia, audio y consolidación. Los fixtures son sintéticos; la red externa queda bloqueada.

## Implementación

- `tests/fixtures/request-86-qa.js`: dependencias, perfil sintético, resolución de locale, mock de audio controlable, consolidación y diagnóstico.
- `tests/request-86-qa.test.js`: unitarias de precedencia/fallback, preferencia namespaced, invariantes, cancelación, defectos, TSV y dictámenes.
- `tests/request-86-qa-e2e.test.js`: Chromium local en 360/768/1280, invitado, recarga, persistencia, foco, responsive, audio rechazado y ausencia de red.
- `js/app.js`: persistencia de preferencia en el namespace activo, incluido perfil aislado.
- `docs/TRACEABILITY.md`: escenarios Gherkin, trazabilidad #86 → #85 y límites.

## Comandos y resultados reales

| Comando | Resultado |
|---|---|
| `npm run test:req86:unit` | PASS, 7/7, exit 0 |
| `npm run test:req86:e2e` | PASS, 2/2, exit 0 |
| `npm test` | PASS, 419 tests: 384 pass, 35 skip, 0 fail, exit 0 |
| `openspec validate --changes "req-86-23-aceptacion-integral-y-cambio-de-idiom" --json` | PASS, 1/1 Change válido, exit 0 |

Viewports E2E: `360×800`, `768×1024` y `1280×800`; se verificaron cambio a `pt-BR`, `lang`, recarga, estado local, invitado, foco, responsive, cancelación/fallback de audio y solicitudes externas bloqueadas. La suite completa incluye 35 skips históricos; no se cuentan como ejecutados.

## Límites

No se reimportan, descargan, producen, sintetizan, transcriben ni vuelven a contar los 1.923 MP3. No se realizan llamadas públicas, despliegues ni afirmaciones de eficacia clínica/pedagógica. La evidencia no certifica Verify, revisión independiente, PR, publicación ni despliegue.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]
