# Tasks

## 1. Modelo puro de resumen de Aventura y textos i18n

- [ ] 1.1 Implementar la función pura `summarizeAdventureSession(session)` (por ejemplo en `js/adventure-orchestrator.js` o módulo dedicado) que calcule retos requeridos completados, aciertos reales al primer intento (`attempt === 1` correcto), retos opcionales omitidos sin contarlos como fallo y bandera `hasReliableEvidence`, y verificarla con pruebas unitarias (primer intento, fallo + corrección, opcional omitido y sesión sin evidencia fiable).
- [ ] 1.2 Añadir las claves de cierre fiel de Aventura en `es-419`, `pt-BR` y `en-US` en `js/i18n-contract.js`.

## 2. Integración en el cierre `fromAdventure` de `js/app.js`

- [ ] 2.1 Actualizar `navigateTo('fin', ...)` y `renderFinView` en `js/app.js` para que cuando `options.fromAdventure === true` derive y renderice el resumen real de Aventura (omitiendo cifras si no hay datos fiables, ocultando dominio clásico «Rondas válidas» / «0 de 4 estrellas» y preservando `renderCelebrationSurface()`), manteniendo intacto el cierre de la ronda clásica cuando `!options.fromAdventure`.

## 3. Verificación E2E privada y regresión

- [ ] 3.1 Añadir prueba E2E en Chromium privado desde la entrada normal (`Nueva aventura`) verificando: (a) cierre tras acertar al primer intento sin resumen clásico ni ceros heredados, (b) cierre tras fallar un reto, corregirlo y omitir un reto opcional sin contarlo como fallo ni como primer intento, (c) conservación del modo clásico y (d) mensajes correctos en `es-419`, `pt-BR` y `en-US`.
- [ ] 3.2 Ejecutar `env -u MULTIPLO_STAGING_URL npm run test:e2e:staging` y las pruebas unitarias/E2E nuevas en local sin omitir comprobaciones, dejando evidencia en PR para revisión independiente sin activar Mini me, fusionar ni desplegar.
