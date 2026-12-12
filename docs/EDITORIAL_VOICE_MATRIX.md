# Matriz editorial de voz

La matriz ejecutable está en `js/editorial-contract.js` y se valida sin red. Cada fila relaciona únicamente una vista/evento existente con una clave `es-419`, `pt-BR` o `en-US`; `audio_id: null` significa explícitamente que no corresponde audio aprobado. El `audio_id` opcional no descarga, produce ni sintetiza archivos.

El insumo editorial conserva tres campos independientes por idioma: `id`, `texto_es_original`, `texto_es_tts_v4`; `id`, `pt_BR`, `texto_pt_BR_tts_v4`; y para #68, `id`, `en_US`, `texto_en_US_tts_v4`. El texto visible continúa siendo el catálogo de UI. Un fallo de acceso al TSV se registra con URL, locale/ID y error exacto; no bloquea la validación de cadenas independientes.

## Request #71 — eventos de aventura

`ADVENTURE_VOICE_MATRIX` (`req-71-v1`) amplía la misma resolución única con 11 eventos observables (`greeting`, `return`, `phase`, `template`, `hint`, `correct`, `error`, `strategy`, `challenge`, `omission`, `closing`) para `es-419`, `pt-BR` y `en-US`. Cada fila conserva por separado `event`, `template`, `locale`, `canonical_id`/`audio_id`, `text`, `context` y `status` (`associated` o `text-only`).

`validateAdventureVoiceMapping()` comprueba las claves i18n, IDs del catálogo Fola, locales exigibles, filas TSV y equivalencia textual sin usar el TSV para reemplazar la UI. Devuelve discrepancias deterministas con evento, ID, locale, texto y error; `recordTsvAccess()` conserva además la URL exacta y el error de acceso. `ADVENTURE_MAPPING_EXTENSION` reserva, sin implementarlas, las familias futuras de logros y recompensas de #74.

Las filas `text-only` no solicitan audio y las asociadas se entregan al routing Fola existente; el coordinador mantiene el texto, el modo invitado y la navegación si falta el recurso. Este Change no descarga, reproduce, produce, sintetiza, transcribe ni transporta MP3; transporte e integridad permanecen en #75–78.

### Procedencia observable

| Evento | Emisor/consumidor actual | Asociación |
|---|---|---|
| `greeting` / `return` | `js/app.js:prepareWelcomeCopy` y botón de inicio | `evento_bienvenida` / `evento_bienvenida_regreso` |
| `phase` | `js/adventure-orchestrator.js` y transición de aventura en `js/app.js` | `evento_comenzar_ronda` |
| `template` | `js/app.js` y plantillas de `js/activity-catalog.js`/`js/aprende.js` | `evento_mostrar_grupos` |
| `hint` / `correct` / `error` | handlers de pista y respuesta en `js/app.js` | `evento_ofrecer_pista`, `evento_acierto_01`, `evento_ayuda_reintentar` |
| `strategy` | `js/contextual-feedback.js` y refuerzo de `js/app.js` | `evento_suma_repetida` |
| `challenge` / `omission` | `js/optional-transition-challenges.js` y controles de omisión de `js/app.js` | text-only, sin ID inventado |
| `closing` | cierre de ronda de `js/app.js` | `evento_fin_ronda` |

La búsqueda reproducible de `event:` en `js/app.js`, junto con los emisores de `js/adventure-orchestrator.js`, `js/contextual-feedback.js` y `js/optional-transition-challenges.js`, es la fuente del censo; no se declaran logros/recompensas de #74 ni eventos posteriores.
