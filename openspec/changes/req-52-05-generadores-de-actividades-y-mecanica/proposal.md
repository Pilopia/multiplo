# Proposal

## Why

Request #52 / AI-03 necesita convertir la variedad pedagógica aprobada en un catálogo local, versionado y reproducible de actividades, sin depender de servicios remotos ni confundir una interacción motriz con evidencia matemática. La línea base ya contiene generadores y prácticas parciales; este Change los integra y amplía con una cobertura común de familias, grados, mecánicas, validadores, ayudas y alternativas accesibles para preparar la aventura posterior.

## What Changes

- Crear un catálogo versionado de actividades para Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación.
- Definir por familia objetivos, fases elegibles, tres grados (`exploración visual`, `resolución con apoyo` y `autónoma`), plantillas materialmente distintas, parámetros, soluciones, distractores, feedback, pistas progresivas, finalización y alternativa accesible.
- Integrar generadores deterministas por semilla y validadores que garanticen soluciones únicas, rangos habilitados, orientación dirigida `a×b = a grupos de b`, ausencia de negativos/ambigüedad y al menos diez instancias por plantilla y grado cuando el dominio lo permita.
- Añadir o completar mecánicas de construir, ordenar, arrastrar, conectar, seleccionar, revelar y alternar, siempre con una alternativa sin arrastre ni precisión fina, feedback textual, sin cronómetro, color, sonido, voz de entrada, STT, micrófono ni datos de audio infantil.
- Validar agrupaciones por igualdad y orientación, no solo por total; mantener reintentos y pistas sin castigo ni contaminación de la evidencia evaluable.
- Reutilizar los motores, controles, SVG, texto y contenido útil existentes, retirando rutas infantiles independientes solo cuando queden sustituidas por la integración de este Change.
- Mantener la vinculación de audio mediante IDs/keys y recursos existentes; la reproducción transversal corresponde a #54 y el preflight/ingestión de Drive y manifiestos a #60/#61. No producir, auditar nuevamente ni regenerar audios en este Change.
- Registrar y probar las nuevas claves y textos tomando como fuente única de producción y QA el catálogo local de FOLA (`docs/FOLA_ADVENTURE_CATALOG.json`, `language: "es"`, textos en `clips[].text`), y publicar en el artefacto Pages un recurso runtime generado desde esa fuente, sin duplicar textos a mano, añadir una capa de internacionalización ni inventar pantallas futuras.
- Mantener el juego invitado, el estado local, la privacidad infantil, la publicación y las APIs existentes; no crear backend, endpoint, IA en runtime, despliegue ni cambios de infraestructura.

## Capabilities

### New Capabilities

- `accessible-activity-catalog`: catálogo versionado de familias, plantillas, grados, mecánicas, validadores, pistas, feedback, textos y audio IDs para las actividades de AI-03.

### Modified Capabilities

- `deterministic-activity-generation`: ampliar la generación reproducible desde preguntas y prácticas parciales al catálogo de familias, plantillas, grados, dominios y validación de instancias de este Change, preservando sus invariantes existentes.
- `world-catalog`: permitir que los objetivos y fases elegibles del catálogo de Mundo 1 describan actividades ejecutables sin habilitar mundos futuros.
- `interactive-grouping-practice`: integrar agrupaciones, redistribución y arreglos del catálogo, conservando validación de igualdad/orientación, controles equivalentes y aislamiento del progreso.
- `optional-sums-patterns-practice`: integrar sumas repetidas, series/conteo y patrones como plantillas del catálogo, conservando unicidad, semilla, accesibilidad y separación de la ronda clásica.

## Impact

- Afecta el catálogo local, generadores/validadores de actividades, renderizadores y controles de interacción, pistas/feedback, textos locales y pruebas unitarias, de integración y E2E locales.
- Reutiliza `question-engine.js`, `progression.js`, `aprende.js`, el motor de guía/audio y activos SVG existentes; cualquier sustitución de rutas se documentará y verificará dentro del Change.
- No cambia contratos de API, almacenamiento remoto, Worker/D1, Pages, DNS, workflows, repositorios externos ni la carpeta de audio aprobada.
- Depende de la continuidad y estado local entregados por #51/A01; la orquestación del flujo corresponde al siguiente incremento #53/A03.
