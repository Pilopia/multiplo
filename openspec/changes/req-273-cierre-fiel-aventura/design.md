# Design

## Diagnóstico en `js/app.js`
En `navigateTo('fin', options)` (`js/app.js`, líneas 1760–1813):
1. `sessionRecovery.complete()` se ejecuta antes de construir el resumen, conservando `sessionRecovery.current`.
2. Sin importar `options.fromAdventure`, la rama `if (currentRound && currentRound.questionRound && currentRound.questionRound.summary)` llama a `renderFinView(currentRound.questionRound.summary, progressionResult)` usando el objeto de la ronda clásica no jugada (0 estrellas, 0 de 4, 0 de 1 rondas válidas).

## Solución propuesta
1. **Separar la presentación sin alterar la progresión:**
   - En `navigateTo('fin', options)`, mantener intactos los efectos de recompensas y progresión (`processRewardAndEquip`, `closeRoundProgression`, `learningHistory.completeRound`, `captureMetrics`, `updateLevelsView`, `renderCelebrationSurface`).
   - Cuando `options.fromAdventure === true`, usar `sessionRecovery.current` (conservada tras `sessionRecovery.complete()`) como única fuente del resumen presentado, sin depender de `currentRound.questionRound.summary`.
2. **Helper puro `summarizeAdventureSession(session)`:**
   - Identifica los retos requeridos (`!optional && activityType !== 'optional-challenge'`) y filtra `state.evidence` por el `cycleId` actual cuando exista.
   - **Completados (`completedRequired`):** cuenta cada `activityId` requerido **una sola vez**, únicamente si tiene evidencia `'correct'` del ciclo actual o estado confirmado `status === 'correct'` en `state.activityStates`. Nunca usa la posición en el plan (`activityIndex`) como prueba.
   - **Primer intento (`firstAttemptCorrect`):** exige explícitamente `attempt === 1 && result === 'correct' && firstAttemptCorrect === true` (necesario porque escenas como `#272` emiten un único evento final `attempt=1` aunque hubiera errores internos). Si alguna actividad requerida completada carece de señal fiable de `firstAttemptCorrect`, omite la cifra de primer intento en lugar de inventarla.
   - **Opcionales:** un reto opcional sin marca durable de omisión no genera conteo inventado ni se convierte en fallo.
   - **Datos fiables (`hasReliableEvidence`):** es `false` si no hay ninguna evidencia real ni estado confirmado de finalización (aunque el plan tenga actividades requeridas válidas). Un reto planificado no es un reto jugado: cuando `hasReliableEvidence === false`, el cierre es neutro y omite todas las cifras numéricas.
3. **Presentación en `renderFinView` y retorno al modo clásico:**
   - Cuando `summary.mode === 'adventure'`, oculta `#fin-domain-summary` («Rondas válidas»), `#fin-pending-factors` y `#fin-stars-container` clásico; oculta `#fin-stars-count` / `#fin-score-text` cuando `!summary.hasReliableEvidence` o cuando la cifra correspondiente no es fiable.
   - Cuando `!options.fromAdventure` (incluyendo volver al modo clásico en la misma página después de Aventura), restaura explícitamente la visibilidad de `#fin-stars-container`, `#fin-stars-count`, `#fin-score-text` y `#fin-domain-summary` con `currentRound.questionRound.summary`.
4. **Sin cambios fuera de alcance:** no tocar `#274`, dificultad, dominio, recompensas, otras tablas, producción ni Mini me.
