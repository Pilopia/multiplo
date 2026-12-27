# Proposal

## Why
Tras completar la introducción visual (`#262`) y el puente `6 × 1 = 1 × 6` (`#272`), el jugador en **Nueva aventura** para la Tabla del 1 aún no practica de forma sistemática y explícita las diez operaciones `1 × 1 … 1 × 10` en rondas cortas, y en su lugar puede recibir actividades no multiplicativas heredadas (como «Construye una suma», asociaciones que ya revelan `1 + 1 = 2`, secuencias como `44, 45, 46, 47` o patrones) o repetir obligatoriamente la introducción `#262` al iniciar una nueva ronda. El Issue `#274` (`[UX infantil] Tabla del 1: practicar de 1 × 1 a 1 × 10 en Aventura`) completa el recorrido de la Tabla del 1 antes de pasar a la Tabla del 2 (`#265`).

## What Changes
- **Práctica explícita de `1 × 1 … 1 × 10` en rondas cortas de Aventura:**
  - Reutilizar las actividades y el checkpoint vigentes (sin crear un modo nuevo ni un motor nuevo) para presentar operaciones explícitas `1 × b` (`b = 1..10`), con una sola consigna y un gesto o elección claros, sin dropdowns ni botones primarios competidores.
  - Nunca mostrar el resultado antes del intento; si se ofrece apoyo visual o suma, debe ayudar a interpretar la operación sin revelar la opción correcta.
  - Un acierto tras corregir completa la práctica y cubre la operación, pero no se registra como acierto inicial ni acredita dominio.
- **Cobertura local por perfil y reanudación inteligente:**
  - Guardar localmente por perfil/namespace las operaciones `1 × 1 … 1 × 10` practicadas con evidencia directa de multiplicación (separado del cálculo de dominio clásico).
  - Al retomar o iniciar otra ronda de Tabla del 1 en Aventura, proponer primero los factores pendientes (`1..10`).
  - Retomar la introducción `#262` si quedó a medias en el checkpoint; una vez completada por el perfil, no exigirla de nuevo al volver/iniciar otra ronda.
- **Exclusión de actividades no multiplicativas en la práctica obligatoria de Tabla del 1:**
  - Los retos de conteo o patrones (`series-conteo`, `patrones`) no acreditan una multiplicación.
  - No intercalar como práctica obligatoria de la Tabla del 1 las pantallas antiguas de «Construye una suma», la asociación que ya muestra `1 + 1 = 2` ni la secuencia `44, 45, 46, 47` (manteniendo intacto el catálogo y los demás niveles).
- **Móvil `360 × 740`, i18n y audio:** cada reto cabe completo en `360 × 740` (incluso al corregir), el gesto táctil no desplaza la página, tocar sigue siendo alternativa, se reutilizan recursos sin generar audio y se conservan `es-419`, `pt-BR` y `en-US`.

## Capabilities

### New Capabilities
- *(Ninguna — se extiende la capacidad existente de Aventura).*

### Modified Capabilities
- `adventure-continuous-orchestration`: Incorporar cobertura persistente por perfil de `1 × 1 … 1 × 10` en rondas cortas de Tabla del 1, priorizando factores pendientes, evitando repetir `#262` una vez completada, excluyendo `series-conteo`/`patrones`/`sumas-repetidas` heredadas de la práctica obligatoria de Tabla del 1 y garantizando que solo la evidencia directa de multiplicación acredite cobertura.

## Impact
- **Código afectado (al ejecutar `apply`):** `js/adventure-orchestrator.js`, `js/app.js`, persistencia local por namespace de cobertura de Tabla del 1 (separada del cálculo de dominio), `css/styles.css`, `js/i18n-contract.js` y pruebas unitarias/E2E en Chromium privado.
- **Fuera de alcance explícito:** no ampliar a otras tablas (`#265`–`#268`), no tocar el cálculo de dominio, no borrar actividades del catálogo ni cambiar otros niveles, no generar audios, no activar Mini me (`disabled`) y no desplegar.
