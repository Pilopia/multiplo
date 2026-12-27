# Tasks

## 1. Modelo puro de resumen de Aventura y textos i18n

- [ ] 1.1 Implementar la función pura `summarizeAdventureSession(session)` (contabilizando cada reto requerido una sola vez por `activityId` con evidencia del ciclo actual o estado confirmado `status === 'correct'`, sin usar `activityIndex`, exigiendo `firstAttemptCorrect === true` explícito para aciertos al primer intento, sin inventar conteos de opcionales ni fallos, y devolviendo `hasReliableEvidence: false` cuando un plan válido no tiene evidencia) y verificarla con pruebas unitarias (primer intento, fallo + corrección, escena `#272` con error interno, opcional omitido y plan válido sin evidencia).
- [ ] 1.2 Añadir las claves de cierre fiel de Aventura (incluyendo cierre neutro sin cifras) en `es-419`, `pt-BR` y `en-US` en `js/i18n-contract.js`.

## 2. Separación de presentación en `js/app.js`

- [ ] 2.1 Actualizar `navigateTo('fin', ...)` y `renderFinView` en `js/app.js` para que `options.fromAdventure === true` derive el resumen desde `sessionRecovery.current` (sin depender de `currentRound.questionRound.summary`, manteniendo intactos recompensas y progresión, y omitiendo cifras cuando `!hasReliableEvidence`), y asegurando que volver al modo clásico en la misma página (`!options.fromAdventure`) restaure su resumen y sus controles.

## 3. Verificación E2E privada y regresión

- [ ] 3.1 Añadir prueba E2E en Chromium privado desde la entrada normal (`Nueva aventura`) verificando: (a) cierre tras acertar al primer intento sin resumen clásico ni ceros heredados, (b) cierre tras fallar un reto, corregirlo y omitir un reto opcional sin contarlo como fallo ni como primer intento, (c) plan válido sin evidencia mostrando cierre neutro sin cifras, (d) retorno al modo clásico en la misma página restaurando su resumen y controles, y (e) mensajes correctos en `es-419`, `pt-BR` y `en-US`.
- [ ] 3.2 Ejecutar `env -u MULTIPLO_STAGING_URL npm run test:e2e:staging` y las pruebas unitarias/E2E nuevas en local sin omitir comprobaciones, dejando evidencia en PR para revisión independiente sin tocar `#274`, dominio, recompensas, producción ni activar Mini me.
