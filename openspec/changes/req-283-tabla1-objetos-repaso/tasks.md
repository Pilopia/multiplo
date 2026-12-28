# Tasks

## 0. Maqueta interactiva revisable (previa al Apply completo)

- [ ] 0.1 Construir y entregar una maqueta jugable local/privada desde **Nueva aventura** a `360 × 740` (sin scroll, toque/arrastre/teclado, error/recuperación, modo mudo y registro de clips reproducidos) mostrando el recorrido `1..10` (`acción con objetos → pregunta 1 × n`, con `#272` en factor 6) y el repaso final de las diez operaciones; verificar en Chromium local antes de continuar con el Apply completo.

## 1. Estado de aprendizaje/repaso y orquestación ordenada 1..10

- [ ] 1.1 Extender `js/tabla-1-coverage.js` para persistir por perfil (`namespace`) la fase (`learning` | `review`), el factor/paso exacto (`learningFactor`, `learningStep`), `learnedFactors` (`1..10`) y `reviewCoveredFactors` (`1..10`), separado de dominio global y recompensas; verificar con pruebas unitarias en `tests/request-283-tabla1-objetos-repaso.test.js`.
- [ ] 1.2 Actualizar `js/adventure-orchestrator.js` para generar la secuencia ordenada `1..10` (`acción concreta con objetos o representación viable de iteración 1 → pregunta 1 × n`, integrando `#272` en el factor `6`) y habilitar el repaso final separado de las diez operaciones solo tras completar `1..10`, sin restaurar formularios desconectados ni afectar tablas `2..10`; verificar con pruebas unitarias.

## 2. Audio coherente por escena y estado (es-419, pt-BR, en-US)

- [ ] 2.1 Actualizar `js/adventure-audio.js` y `js/app.js` para resolver el audio por escena, fase y estado (`acción`, transición `acción → pregunta`, `error`, `pista` y `repaso`), priorizando `activity.audio_id` y usando `pregunta_01x01`…`pregunta_01x10` y clips aprobados que coincidan con la acción visible, prohibiendo fallback a `adv_multiply_match_instruction` cuando no hay elementos para unir; verificar con pruebas unitarias el mapeo en `es-419`, `pt-BR` y `en-US` y el caso de clip faltante (solo texto).
- [ ] 2.2 Documentar en el Change/PR las frases faltantes cuando no exista clip aprobado para un estado específico, sin generar audios nuevos ni borrar clips de otras rutas.

## 3. UI Mundo Manzana, recuperación exacta, resumen fiel y E2E privadas

- [ ] 3.1 Conectar en `js/app.js`, `js/i18n-contract.js` y `css/styles.css` la ejecución de acciones concretas y preguntas `1 × n` en Mundo Manzana, el repaso final con pista opcional tras error, el guardado automático exacto en ambas fases y el resumen fiel a lo realmente jugado, asegurando `360 × 740` sin scroll (`scrollY === 0`) y sin exponer «Fola» en texto, audio ni `alt`.
- [ ] 3.2 Añadir pruebas E2E privadas en `tests/request-283-tabla1-objetos-repaso-e2e.test.js` (`360 × 740`, toque/teclado, error y reanudación en aprendizaje y repaso, idiomas `es-419`/`pt-BR`/`en-US`, modo mudo y registro real de clips reproducidos en `1 × 7 … 1 × 10` más caso con clip faltante) y ejecutar `env -u MULTIPLO_STAGING_URL npm run test:e2e:staging` y las suites de `#262`, `#272`, `#273`, `#274` y `#283` sin omitir comprobaciones.
