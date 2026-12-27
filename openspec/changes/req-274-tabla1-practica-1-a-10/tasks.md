# Tasks

## 1. Cobertura local por perfil y orquestación `1 × 1 … 1 × 10`

- [ ] 1.1 Implementar el módulo/helpers puros de cobertura de Tabla del 1 por perfil (`namespace`), persistiendo `introCompleted`, `commuteCompleted` y `coveredFactors` (`1..10`) únicamente con evidencia directa de multiplicación (`a === 1`, `b ∈ 1..10`), separado del cálculo de dominio y verificando que `series-conteo`, `patrones` o demostraciones nunca acrediten cobertura.
- [ ] 1.2 Actualizar `js/adventure-orchestrator.js` para que en Tabla del 1: (a) priorice factores pendientes de `1..10` en rondas cortas usando actividades explícitas de multiplicación sin revelar el resultado, (b) omita `#262` obligatoria cuando `introCompleted === true` (conservando su reanudación por checkpoint si quedó a medias), y (c) excluya «Construye una suma», `1 + 1 = 2`, `44, 45, 46, 47` y `patrones` de la práctica obligatoria de Tabla del 1 sin borrarlos del catálogo ni afectar otras tablas.

## 2. Integración en `js/app.js`, móvil `360 × 740` e i18n

- [ ] 2.1 Conectar en `js/app.js` la lectura y guardado por perfil de la cobertura `1 × 1 … 1 × 10` al iniciar/retomar Aventura y al resolver retos `1 × b`, asegurando que un acierto tras error cubra el factor sin registrarse como `firstAttemptCorrect` ni dominio.
- [ ] 2.2 Verificar y ajustar en `css/styles.css` e `js/i18n-contract.js` que cada reto de `1 × 1 … 1 × 10` quepa completo en `360 × 740` sin scroll horizontal ni vertical (incluido error/corrección), sin dropdowns ni botones primarios competidores, con toque equivalente y soporte en `es-419`, `pt-BR` y `en-US` sin generar audios.

## 3. Pruebas unitarias, E2E privadas y regresión

- [ ] 3.1 Añadir pruebas unitarias y E2E en Chromium privado (`360 × 740`, sonido apagado) cubriendo: entrada por Nueva aventura, salida/recarga con tabla parcialmente practicada proponiendo pendientes sin repetir `#262`, error y corrección sin revelar respuesta ni marcar primer intento, cobertura completa `1 × 1 … 1 × 10` en el mismo perfil, aislamiento entre perfiles y mensajes en `es-419`, `pt-BR` y `en-US`.
- [ ] 3.2 Ejecutar `env -u MULTIPLO_STAGING_URL npm run test:e2e:staging` y las suites nuevas en local sin omitir comprobaciones, dejando evidencia en PR para revisión independiente sin ampliar a otras tablas, sin tocar dominio ni activar Mini me.
