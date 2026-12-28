# Proposal

## Why
En el artefacto publicado (`2535b010…`), el recorrido de la **Tabla del 1** en **Nueva aventura** separa la introducción/puente (`#262`, `#272`) de rondas por semilla (`#274`), y `js/adventure-audio.js` mapea `multiplicacion-template-1` a `adv_multiply_match_instruction` (pidiendo unir representaciones cuando en `1 × 7 … 1 × 10` solo hay botones de respuesta), mientras `js/app.js` (`speakAdventureActivityInstruction`) resuelve el audio aparte del texto visible. El Issue `#283` cierra la Tabla del 1 en **Mundo Manzana** integrando `#262`, `#272`, `#273` y `#274` con lo útil de la iteración 1 en un único recorrido jugable: aprender `1 × 1 … 1 × 10` en orden (`acción con objetos → pregunta 1 × n`), pasar luego a un repaso final separado de las diez operaciones y garantizar que el audio reproducido coincida siempre con la acción visible, sin bloquear ni iniciar todavía la Tabla del 2 (`#265`).

## What Changes
- **Recorrido de aprendizaje `1` a `10` en orden (`acción concreta → pregunta 1 × n`) en Mundo Manzana:**
  - Para cada factor `n = 1..10` en orden, presentar primero una acción concreta con platos/manzanas u otra representación existente viable (colocar, agrupar o unir solo donde existan elementos y destinos visibles y operables), seguida inmediatamente de la pregunta explícita `1 × n` para ese mismo factor sin revelar el resultado antes de responder.
  - Integrar el puente `6 × 1 ↔ 1 × 6` (`#272`) en el punto natural del factor `6`, sin convertirlo en una ruta aparte ni repetir la demostración.
  - Reutilizar ejercicios/representaciones viables de la iteración 1 dentro del recorrido sin restaurar formularios ni pantallas desconectadas y sin borrar el catálogo.
- **Repaso final separado de las 10 operaciones:**
  - Solo tras completar las diez parejas `acción → pregunta` (`1..10`), habilitar el repaso de las diez operaciones sin repetir la demostración ni mostrar respuestas, con pista opcional tras error y reintento.
  - Guardado automático en ambas fases conservando el punto exacto (factor, paso `acción`/`pregunta` o repaso) y resumen fiel a lo realmente jugado, sin alterar dominio global ni recompensas.
- **Coherencia estricta de audio y texto por escena y estado (`es-419`, `pt-BR`, `en-US`):**
  - Mapear el audio por escena, fase y estado (`acción`, transición `acción → pregunta`, `error`, `pista`, `repaso`), usando clips aprobados existentes (como `pregunta_01x01`…`pregunta_01x10` y clips de acción correspondientes).
  - Prohibir fallback a una consigna vieja distinta (como `adv_multiply_match_instruction` cuando no hay elementos para unir). Si falta un clip adecuado, mostrar la consigna correcta en texto sin reproducir audio equivocado y documentar la frase faltante (sin generar audios nuevos ni borrar audios de otras rutas).
- **Maqueta interactiva revisable previa al Apply completo:**
  - Entregar primero una maqueta jugable local/privada desde **Nueva aventura** a `360 × 740` (sin scroll, con toque/arrastre/teclado, error/recuperación, modo mudo y registro de clips realmente reproducidos) antes de ejecutar el Apply completo.

## Capabilities

### New Capabilities
- *(Ninguna — se extiende la capacidad existente de Aventura).*

### Modified Capabilities
- `adventure-continuous-orchestration`: Integrar en Tabla del 1 (Mundo Manzana) la secuencia ordenada `1..10` de `acción concreta → pregunta 1 × n` (con el puente `6 × 1 ↔ 1 × 6` en el factor 6), el repaso final separado de las diez operaciones, la reanudación exacta en ambas fases y la resolución de audio alineada al texto y acción visibles sin fallback engañoso.

## Impact
- **Código afectado (al aprobarse maqueta y ejecutar `apply`):** `js/adventure-orchestrator.js`, `js/adventure-audio.js`, `js/tabla-1-coverage.js`, `js/app.js`, `js/i18n-contract.js`, `css/styles.css`, posibles adaptaciones de escena en `js/tabla-1-scene.js` / `js/tabla-1-commute-scene.js` o nueva escena/paso reutilizable de Mundo Manzana, y pruebas unitarias + E2E privadas en Chromium (`360 × 740`).
- **Fuera de alcance explícito:** no reabrir ni revertir `#262`, `#272`, `#273` o `#274`, no tocar tablas `2–10` (`#265–#268`), no cambiar dominio global ni recompensas, no crear tablero nuevo, no generar audios nuevos, no activar Mini me (`disabled`) y no desplegar ni fusionar.
