# Apply evidence — Request #81

Estado: evidencia técnica local del Apply; no certifica aprendizaje, revisión independiente, PR, publicación ni despliegue.

## Identidad y dependencia

- Worktree/candidato observado: `request-81-18-qa-de-persistencia-privacidad-y-conti`.
- HEAD base observado: `2f912986321058820221ffe7b8842f3a17933d47`.
- Prerrequisito #80 integrado: merge PR #122 (`2f91298`, `Merge pull request #122 from Pilopia/doc-close-80-17-qa-pedagogica-y-aventura-continua`), con implementación #80 en `e019af4`/`6dc0074` y Change archivado.
- No se hicieron llamadas públicas, despliegue, cambios de API, Pages, DNS, proxy, workflows, infraestructura ni datos de usuario.

## Inventario reutilizado

| Área | Writers/readers/harnesses usados | Escenarios #81 |
|---|---|---|
| checkpoint/sesión | `js/session-recovery.js`, `js/progress-sync.js:createCheckpointStore`, `tests/session-recovery.test.js` | 2.1, 2.3 |
| progreso/migración | `js/progress-sync.js:migrateHistoryToEvents`, `migrateNamespaceStorage`, `tests/progress-sync.test.js` | 2.2, 2.5 |
| historial | `js/learning-history.js`, `tests/learning-history.test.js` | 2.2, 2.3, 2.5 |
| recompensas/cosmética | `js/achievements-rewards.js`, `tests/achievements-rewards.test.js` | 2.4, 2.5 |
| namespaces | `js/auth-context.js:createContextStorage`, `tests/auth-unit.test.js` | 2.4, 2.5 |
| métricas/instrumentación | `js/metrics-outbox.js`, `js/progress-sync.js:validateEvent`, `tests/metrics-outbox-e2e.test.js` | 3.1 |
| audio/editorial | `js/narration-audio-player.js`, suites #75–#79 | 3.2, 3.3 |

No se creó un almacén, namespace, transporte ni harness paralelo de producción.

## Fixtures y pruebas añadidas

- `tests/fixtures/request-81-persistence.js`: semillas fijas, historial clásico migrable, invitado, dos UUID sintéticos e instrumentación sintética; no contiene PII, voz ni datos infantiles reales.
- `tests/request-81-persistence-privacy.test.js`: 9 pruebas unitarias para fases/transiciones, migración repetible, corrupción/cuota, invitado/recompensas, aislamiento, privacidad y audio fallback.
- `tests/request-81-persistence-privacy-e2e.test.js`: Chromium local; recuperación en warming/practice/closing, seed/checkpoint/cierre idempotente y bloqueo de red externa. La única solicitud externa observada fue Google Fonts y fue abortada; no hubo API, TSV, MP3 ni audio editorial remoto.
- `package.json`: comandos `test:req81:unit` y `test:req81:e2e`.

## Resultados reproducibles

| Comando | Resultado |
|---|---|
| `npm run test:req81:unit` | PASS, 9/9, exit 0 |
| `npm run test:req81:e2e` | PASS, 1/1 Chromium local, exit 0 |
| `npm test` | PASS, 344 pass / 379 total, 35 skips existentes o condicionales, 0 fallos, exit 0 |
| `openspec validate --changes req-81-18-qa-de-persistencia-privacidad-y-conti` | PASS, 1/1, exit 0 |
| `git diff --check` | PASS, exit 0 |

La matriz específica fue ejecutada antes y después de corregir las aserciones de prueba; la regresión completa fue ejecutada después de la corrección. Los skips no se presentan como cobertura ejecutada.

## Correcciones de revisión verificadas

- El guard de dependencia exige que `2f91298` sea ancestro de `HEAD` mediante `git merge-base --is-ancestor` y comprueba en el candidato el Change archivado de #80 y su `apply-evidence.md`.
- Cada recuperación compara evidencia y eventos con el snapshot previo y repite `recover()` para demostrar que no se duplican.
- Se eliminaron los cinco deltas duplicados de la raíz `specs/`; los deltas permanecen únicamente bajo `openspec/changes/req-81-18-qa-de-persistencia-privacidad-y-conti/specs/`.
- La prueba del invitado persiste y relee la preferencia mediante `createLocalePreferenceStore`, además de recompensas idempotentes y separación cosmética/evidencia.

Después de estas correcciones, `npm run test:unit` pasó 215/215 y `npm run test:e2e` pasó 56/56, ambos con exit 0. No se modificaron infraestructura, API, publicación, workflows ni datos de usuario.

## Privacidad y editorial

La suite rechaza campos personales exactos antes de transporte, usa únicamente valores sintéticos y comprueba que no se generan colas de métricas en el flujo local. El reproductor ausente/corrupto conserva texto equivalente, locale y `retry: false`. Las suites editoriales existentes conservan URL/ID/locale/rule en diagnósticos de TSV/MP3 sintéticos sin descargar recursos; no se obtuvieron TSV ni MP3 durante este Apply. Esto no certifica el lote editorial ni tratamiento real de datos infantiles.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]
