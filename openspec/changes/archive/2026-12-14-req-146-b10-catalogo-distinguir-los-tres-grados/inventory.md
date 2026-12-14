# Inventario B10 — Request #146 / H-PED-03

## Escritores y consumidores

| Contrato | Escritores | Consumidores | Dependencias cubiertas |
| --- | --- | --- | --- |
| grado, versión y rango de `b` | `js/activity-catalog.js` (`B10_GRADE_POLICY`, `generateCatalogActivity`) | `js/adventure-orchestrator.js`, `js/app.js`, pruebas B10 | #139, #140, #143, #144 |
| representación y pista | `withB10Payload` y `appendB10Support` | tarjetas de agrupaciones, sumas repetidas y B07 en Aventura | #139, #140, #143 |
| distractores y solución única | generadores existentes + `b10Distractors` | validadores existentes, controles visibles y E2E | #140, #143 |
| segundo factor dirigido | `b10Factor` usando contexto/semilla | agrupaciones, sumas repetidas y multiplicación | #139, #140, #143, #144 |
| compatibilidad histórica | validadores tolerantes y lectura de payload previo | `session-recovery` y planes ya guardados | #139, #144 |

La única nueva ruta de composición es `includeB10`, opt-in para QA local y la entrada normal de Aventura; no cambia API, almacenamiento, infraestructura ni publicación.

## Evidencia de alcance

- Familias modificadas: `agrupaciones`, `sumas-repetidas`, `multiplicacion`.
- Familias no modificadas por la política: series, patrones y memoria.
- Pruebas: `tests/request-146-b10.test.js` y `tests/request-146-b10-e2e.test.js`.
- Red externa bloqueada; no se ejecutó staging ni despliegue.
