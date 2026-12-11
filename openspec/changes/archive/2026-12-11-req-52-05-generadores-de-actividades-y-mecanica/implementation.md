# Evidencia de Apply — Request #52 / AI-03

## Inventario y sustitución

| Área | Línea base reutilizada | Contrato AI-03 |
|---|---|---|
| Ronda clásica | `js/question-engine.js`, `js/progression.js`, `js/world-catalog.js` | Se conserva separada; `generateCatalogPlan` no escribe progreso ni reemplaza cuatro preguntas |
| Agrupaciones | `js/agrupaciones.js` | Validador de igualdad/orientación y controles existentes |
| Sumas, series y patrones | `js/optional-practice.js` | Se conservan tres prácticas legadas y se añade el catálogo común de seis familias |
| Guía/audio | `js/star-guide.js`, `js/fola-catalog.js`, SVG/WAV versionados | Texto visible y `audio_id` canónico; no se producen WAV |
| Persistencia | `localStorage` defensivo existente | El catálogo es efímero; fallos de storage no bloquean la actividad |

El único nuevo contrato compartido es `js/activity-catalog.js`. No se retiraron rutas infantiles porque las búsquedas de callers demostraron que las prácticas heredadas siguen siendo consumidoras activas; se integró el catálogo AI-03 sin eliminar esos motores.

## Comandos y resultados

- `node scripts/build-fola-runtime.mjs` — exit 0; genera `js/fola-adventure-text.js` desde `docs/FOLA_ADVENTURE_CATALOG.json` (`language: es`, `clips[].text`).
- `npm run test:unit` — exit 0; 92 tests, 92 aprobados, 0 fallos.
- `npm run test:e2e` — exit 0; 33 tests, 33 aprobados, 0 fallos; los skips pertenecen a escenarios históricos condicionados por fixtures no disponibles.
- `npm test` — exit 0; 207 tests, 190 aprobados, 34 skips, 0 fallos.
- `openspec validate req-52-05-generadores-de-actividades-y-mecanica --strict` — Change válido.

El E2E AI-03 usa Chromium local y datos sintéticos: comprueba invitado, seis familias, apertura de Multiplicación, foco/controles del flujo existente y ausencia de solicitudes externas del Change. Las fuentes históricas de Google Fonts se excluyen explícitamente de ese aserto.

## Limitaciones declaradas

No se desplegó, no se hicieron llamadas a la API pública, no se produjeron ni auditaron audios, y no se activó tratamiento real de datos infantiles. La no repetición entre ciclos y la orquestación de refuerzo permanecen fuera de este Change y corresponden a #53; dentro de una ronda/plan no se repite una instancia exacta sin excepciones.
