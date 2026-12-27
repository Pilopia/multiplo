# Proposal

## Why
Cuando un jugador invitado entra por **Nueva aventura** y completa el ciclo de Aventura, la ruta `navigateTo('fin', { speak: true, fromAdventure: true })` en `js/app.js` ignora la sesión de Aventura recién terminada y renderiza `currentRound.questionRound.summary`, el resumen de la ronda clásica no jugada. Como resultado, el cierre muestra mensajes falsos y ceros heredados («Completaste la ronda de cuatro preguntas», «0 de 4 estrellas», «Rondas válidas: 0 de 1»). El Issue `#273` (`[Bug Aventura] Mostrar el cierre de la sesión jugada, no la ronda clásica`) corrige únicamente este bug de resumen ya descrito en `#252`, sin tomar su rediseño del estiramiento ni alterar otras tablas, dificultad o recompensas.

## What Changes
- Separar en `js/app.js` la presentación del cierre de **Aventura** (`fromAdventure: true`) de la presentación de la **ronda clásica**, manteniendo intactos los efectos de recompensas y progresión, y derivando el resumen de cierre exclusivamente de la evidencia real de la sesión de Aventura terminada (`sessionRecovery.current`, conservada tras `sessionRecovery.complete()`, sin depender de `currentRound.questionRound.summary`):
  - Reconocer el recorrido real de Aventura sin mostrar «ronda de cuatro preguntas», «0 de 4 estrellas» ni «Rondas válidas: 0 de 1».
  - Contabilizar cada reto requerido completado **una sola vez** por `activityId`, únicamente mediante evidencia del ciclo actual o estado confirmado de finalización (`status === 'correct'`), sin usar la posición en el plan (`activityIndex`) como prueba.
  - Exigir `firstAttemptCorrect === true` explícito (además de `attempt === 1` y `result === 'correct'`) para contabilizar aciertos al primer intento, dado que escenas como `#272` registran un único evento final `attempt=1` aunque hubiera errores internos; si la evidencia no permite un total fiable, omitir la cifra.
  - Si el plan es válido pero no hay evidencia real ni estados confirmados, mostrar un **cierre neutro sin cifras** en vez de mostrar un cero falso (un reto planificado no es un reto jugado).
  - No medir dominio escolar; para retos opcionales sin marca durable de omisión, no inventar conteo ni convertirlos en fallos.
  - Conservar intacto el resumen y comportamiento de la ronda clásica cuando `!options.fromAdventure`, incluyendo la restauración de sus controles y resumen al volver al modo clásico en la misma página.
- Soportar los mensajes de cierre fiel de Aventura en `es-419`, `pt-BR` y `en-US` dentro de `js/i18n-contract.js`.

## Capabilities

### New Capabilities
- *(Ninguna — se corrige el comportamiento de cierre dentro de la capacidad existente de Aventura).*

### Modified Capabilities
- `adventure-continuous-orchestration`: Garantizar que el cierre de una sesión de Aventura use exclusivamente la evidencia real de esa sesión (completados, primer intento real, omisión de retos opcionales sin fallo, omisión de cifra si faltan datos fiables y soporte trilingüe), preservando intacto el cierre de la ronda clásica.

## Impact
- **Código afectado (al ejecutar `apply`):** `js/app.js` (derivación y renderizado de resumen para `fromAdventure`), posible helper puro en `js/` para cálculo determinista del resumen de Aventura, `js/i18n-contract.js` (`es-419`, `pt-BR`, `en-US`), y pruebas unitarias + E2E en Chromium privado (entrada normal de Aventura con aciertos al primer intento, con fallo + corrección + reto opcional omitido, verificación de modo clásico y los 3 locales).
- **Fuera de alcance explícito:** no tocar `#274`, dificultad, recompensas/logros/accesorios, otras tablas, producción, ni activar Mini me (`disabled`).
