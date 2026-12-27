# Tasks

## 1. Cobertura local por perfil y orquestación `1 × 1 … 1 × 10`

- [x] 1.1 Implementar el módulo/helpers puros de cobertura de Tabla del 1 por perfil (`namespace`), persistiendo `introCompleted`, `commuteCompleted` y `coveredFactors` (`1..10`) de forma independiente (sin deducir `commuteCompleted` desde `introCompleted`) y acreditando cobertura únicamente con evidencia directa de multiplicación (`a === 1`, `b ∈ 1..10`), separado del cálculo de dominio.
- [x] 1.2 Actualizar `js/adventure-orchestrator.js` para Tabla del 1: (a) retomar o iniciar `#262` si `!introCompleted`, ofrecer `#272` sin repetir `#262` si `introCompleted && !commuteCompleted`, e ir directo a la práctica pendiente `1 × b` solo cuando ambos estén completos; (b) priorizar factores pendientes de `1..10` en rondas cortas sin revelar el resultado; y (c) excluir «Construye una suma», `1 + 1 = 2`, `44, 45, 46, 47` y `patrones` de la práctica obligatoria de Tabla del 1 sin borrarlos del catálogo ni afectar otras tablas.

## 2. Experiencia Mundo Manzana en `js/app.js`, móvil `360 × 740` e i18n

- [x] 2.1 Conectar en `js/app.js` la lectura y guardado por perfil de `introCompleted`, `commuteCompleted` y `coveredFactors` al iniciar/retomar Aventura y al resolver retos `1 × b`, renderizando los retos de Tabla del 1 con la estética y recursos de Mundo Manzana (`manzana.svg`, `plato.svg`, la estrella) y operación `1 × b` visible, sin revelar el resultado antes del intento y sin registrar correcciones tras error como `firstAttemptCorrect` ni dominio.
- [x] 2.2 Reemplazar los tres `alt="Fola"` en `js/tabla-1-scene.js` y `js/tabla-1-commute-scene.js` (y evitar «Fola» en texto, audio de interfaz o nombres accesibles de Mundo Manzana): usar `alt=""` si la imagen de la estrella es decorativa o su descripción localizada en `es-419`, `pt-BR` y `en-US` si aporta información, conservando archivos, clases, catálogo e IDs internos.
- [x] 2.3 Verificar y ajustar en `css/styles.css` e `js/i18n-contract.js` que cada reto de `1 × 1 … 1 × 10` en Mundo Manzana quepa completo en `360 × 740` sin scroll horizontal ni vertical (incluido error/corrección), sin dropdowns ni botones primarios competidores, con toque equivalente y soporte en `es-419`, `pt-BR` y `en-US` sin generar audios.

## 3. Pruebas unitarias, E2E privadas y regresión

- [x] 3.1 Añadir pruebas unitarias y E2E en Chromium privado (`360 × 740`, sonido apagado) cubriendo: entrada por Nueva aventura en Mundo Manzana, salida y reingreso entre `#262` y `#272` (sin repetir `#262` y sin saltar `#272`), salida/recarga con tabla parcialmente practicada proponiendo pendientes sin repetir `#262`/`#272`, error y corrección sin revelar respuesta ni marcar primer intento, cobertura completa `1 × 1 … 1 × 10` en el mismo perfil, aislamiento entre perfiles, ausencia de «Fola» en texto/nombres accesibles de Mundo Manzana y mensajes en `es-419`, `pt-BR` y `en-US`.
- [x] 3.2 Ejecutar `env -u MULTIPLO_STAGING_URL npm run test:e2e:staging` y las suites nuevas en local sin omitir comprobaciones, dejando evidencia en PR para revisión independiente sin ampliar a otras tablas (`#265`), sin tocar dominio ni activar Mini me.
