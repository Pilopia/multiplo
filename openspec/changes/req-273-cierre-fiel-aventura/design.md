# Design

## Diagnóstico en `js/app.js`
En `navigateTo('fin', options)` (`js/app.js`, líneas 1760–1813):
1. `sessionRecovery.complete()` se ejecuta antes de construir el resumen.
2. Sin importar `options.fromAdventure`, la rama `if (currentRound && currentRound.questionRound && currentRound.questionRound.summary)` llama a `renderFinView(currentRound.questionRound.summary, progressionResult)` usando el objeto de la ronda clásica no jugada (0 estrellas, 0 de 4, 0 de 1 rondas válidas).

## Solución propuesta
1. **Capturar la sesión de Aventura antes de completarla:** cuando `options.fromAdventure === true`, leer `const adventureSession = sessionRecovery.current` antes de `sessionRecovery.complete()`.
2. **Helper puro `summarizeAdventureSession(session)`:**
   - Recorre las actividades requeridas (`!optional && activityType !== 'optional-challenge'`) y la evidencia real (`state.evidence`) + estados confirmados (`state.activityStates`).
   - Calcula:
     - `completedRequired`: cantidad de actividades requeridas completadas.
     - `totalRequired`: total de actividades requeridas del plan.
     - `firstAttemptCorrect`: solo cuando existe evidencia explícita de `attempt === 1` con `result === 'correct'` y `firstAttemptCorrect === true` (una actividad corregida en intento >= 2 suma a `completedRequired`, nunca a `firstAttemptCorrect`).
     - `skippedOptional`: retos opcionales omitidos (`skipped === true`), nunca contados como fallos.
     - `hasReliableEvidence`: `true` únicamente si hay evidencia o actividades requeridas reales; si es `false`, el UI **omite** las cifras numéricas en lugar de imprimir `0`.
3. **Renderizado dedicado en `renderFinView` cuando `summary.mode === 'adventure'`:**
   - Oculta/omite `#fin-domain-summary` («Rondas válidas: 0 de 1»), `#fin-pending-factors` y las 4 estrellas clásicas heredadas (`#fin-stars-container` / `0 de 4 estrellas`) para no mezclar métricas clásicas ni medir dominio en Aventura.
   - Muestra en `#heading-fin`, `#fin-summary-message`, `#fin-stars-count` / `#fin-score-text` (ocultando si `!hasReliableEvidence`) los textos fieles de Aventura en `es-419`, `pt-BR` y `en-US`.
   - Mantiene intacta la ruta clásica (`!options.fromAdventure`) y el evento `cycle.completed` / `renderCelebrationSurface()`.
4. **Sin cambios fuera de alcance:** no tocar `#274`, dificultad, recompensas, otras tablas ni producción.
