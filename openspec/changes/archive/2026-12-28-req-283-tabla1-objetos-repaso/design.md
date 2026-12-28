# Design

## Context
En `main` (`2535b010…`), `#262`, `#272`, `#273` y `#274` aportaron la escena de introducción (`tabla-1-scene-v1`), el puente `6 × 1 ↔ 1 × 6` (`tabla-1-commute-v1`), el resumen fiel (`summarizeAdventureSession`) y el almacén `multiplo_tabla1_coverage_v1_<namespace>`. Sin embargo:
1. El orquestador separa intro/puente de rondas por semilla y no guía en orden `1..10` (`acción concreta → pregunta 1 × n`) ni separa un repaso final completo tras las diez parejas.
2. En `js/adventure-audio.js`, `multiplicacion-template-1` está mapeado a `adv_multiply_match_instruction` (que pide unir representaciones cuando en `1 × 7 … 1 × 10` solo hay opciones de respuesta), y `js/app.js` resuelve `audioId` sin distinguir escena/estado ni suprimir un fallback incompatible.

## Goals / Non-Goals
**Goals:**
- Entregar primero una maqueta interactiva local/privada jugable desde **Nueva aventura** (`360 × 740`) para validar la UX antes del Apply completo.
- Integrar el aprendizaje ordenado `1..10` (`acción concreta con platos/manzanas o representación viable → pregunta 1 × n` del mismo factor, con `#272` en el factor `6`) y el repaso final separado de las 10 operaciones en Mundo Manzana.
- Reutilizar representaciones viables de la iteración 1 (agrupación, unión donde existan elementos y destinos visibles y operables, selección) sin restaurar formularios desconectados ni borrar el catálogo.
- Garantizar trazabilidad exacta de audio por escena/estado (`es-419`, `pt-BR`, `en-US`) usando clips existentes aprobados (`pregunta_01x01`…`pregunta_01x10`, `adv_groups_build_instruction`, `evento_instruccion_opciones`, etc.) o solo texto si falta un clip adecuado.

**Non-Goals:**
- No reabrir ni revertir `#262`, `#272`, `#273` o `#274`.
- No tocar tablas `2–10` (`#265–#268`), ni alterar dominio global ni recompensas.
- No generar audios nuevos ni borrar audios existentes de otras rutas.
- No activar Mini me, no crear tablero nuevo, no fusionar ni desplegar.

## Decisions
1. **Estado persistente por perfil de Tabla del 1 (`multiplo_tabla1_coverage_v1_<namespace>`):**
   - Extender el almacén existente sin romper compatibilidad con los campos vigentes (`introCompleted`, `commuteCompleted`, `coveredFactors`), añadiendo el progreso de fase (`learning` vs `review`), `learningFactor` (`1..10`), `learningStep` (`'action' | 'question'`), `learnedFactors` (`1..10`) y `reviewCoveredFactors` (`1..10`).
   - El guardado automático conserva el punto exacto al salir/recargar tanto en `learning` como en `review`, y el resumen refleja lo realmente jugado sin modificar `progressionState.tables[1]` ni recompensas.
2. **Secuencia guiada `1..10` (`acción → pregunta`) + repaso final en `js/adventure-orchestrator.js`:**
   - **Fase `learning`:** avanza en orden `n = 1..10`. Para cada factor `n`:
     - Paso `action`: acción concreta con platos/manzanas o representación viable de iteración 1 (para `n = 6`, integra `#272` `6 × 1 ↔ 1 × 6` en su punto natural; para otros factores, colocar/agrupar/unir solo cuando existan elementos y destinos operables).
     - Paso `question`: pregunta explícita `1 × n` en Mundo Manzana (`3` opciones, sin mostrar el resultado antes de responder).
   - **Fase `review`:** habilitada únicamente cuando `learnedFactors` contiene `1..10`; propone las 10 operaciones `1 × 1 … 1 × 10` sin repetir la demostración ni revelar respuestas, con pista opcional tras error y reintento.
3. **Resolución estricta de audio (`js/adventure-audio.js` + `js/app.js`):**
   - Priorizar `activity.audio_id` explícito cuando esté declarado para la escena/estado en vez de forzar el mapeo genérico de `multiplicacion-template-1` (`adv_multiply_match_instruction`).
   - Mapear preguntas `1 × n` (`n = 1..10`) en Mundo Manzana/repaso a `pregunta_01x01`…`pregunta_01x10` (existentes en `es-419`, `pt-BR` y `en-US`) y pasos de acción a clips que coincidan con la acción real; si un estado carece de clip aprobado compatible, pasar `audioId: null` / `editorialOnly` sin audio para que solo se muestre la consigna visual correcta y documentar la frase faltante.
4. **Maqueta interactiva previa (`0.1`) y verificación E2E privada:**
   - La tarea `0.1` entrega una maqueta local/privada jugable desde **Nueva aventura** a `360 × 740` (sin scroll, toque/arrastre/teclado, error/recuperación, mudo y registro de clips reproducidos) antes de ejecutar el Apply completo.

## Risks / Trade-offs
- [Riesgo: regresiones en pruebas legacy que inician en Tabla del 1] → Mantener compatibilidad con flags explícitos del orquestador y verificar `test:e2e:staging` y pruebas de `#262`, `#272`, `#273`, `#274`.
- [Riesgo: clip inexistente para alguna transición específica] → Prohibir fallback a clips de otra acción (`adv_multiply_match_instruction`), dejar texto correcto sin audio equivocado y documentar la frase faltante.
