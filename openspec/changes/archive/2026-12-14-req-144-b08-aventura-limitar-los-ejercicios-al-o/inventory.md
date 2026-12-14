# Inventario B08

El alcance está limitado a la creación de planes nuevos y sus generadores locales.

| Componente | Caller | Payload producido | Cambio B08 |
| --- | --- | --- | --- |
| `js/adventure-orchestrator.js` | `generateAdventurePlan` y las ramas `includeGrouping`, `includeRepeatedSums`, `includePatterns`, `includeMemory`, `includeB07` | actividad con `objective`, `table`, `selection` y `payload` | construir y pasar el contexto dirigido; marcar procedencia de repaso |
| `js/activity-catalog.js` | todos los callers del orquestador y tests de catálogo | contrato común de familias | derivar factores, grupos, pasos y pares desde el contexto |
| `js/agrupaciones.js` | `createGroupingActivity` | `a` grupos de `b`, solución y estado inicial | recibe `a = tabla` en planes evaluables |
| `js/optional-practice.js` | `createRepeatedSumVariantActivity` | `groups`, `value`, suma y producto | recibe `groups = tabla` |
| `js/pattern-activity.js` / series internas | `generatePatternPayload` / `createSeriesPayload` | términos, hueco, paso y respuesta | recibe `step = tabla` |
| `js/memory-association-activity.js` | `createMemoryAssociationActivity` | pares grupo-suma, suma-producto u operación-producto | primer y demás pares usan la tabla dirigida |
| `js/multiplication-representation-activity.js` | templates B07 desde `generateCatalogActivity` | orientación y opciones de operación | conserva la pareja dirigida |
| `js/session-recovery.js` | `validateSessionPlan`, `recover` | checkpoint v2 completo | sin cambios: no regenera ni reclasifica planes persistidos |

No se modifican Pages, API, workflows, infraestructura, rutas históricas ni el formato/versionado de planes.
