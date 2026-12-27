# Proposal

## Why
Tras completar la introducción visual (`#262`) y el puente `6 × 1 = 1 × 6` (`#272`), el jugador en **Nueva aventura** para la Tabla del 1 aún no practica de forma sistemática y explícita las diez operaciones `1 × 1 … 1 × 10` en rondas cortas, y en su lugar puede recibir actividades no multiplicativas heredadas (como «Construye una suma», asociaciones que ya revelan `1 + 1 = 2`, secuencias como `44, 45, 46, 47` o patrones) o repetir obligatoriamente la introducción `#262` al iniciar una nueva ronda. El Issue `#274` (`[UX infantil] Tabla del 1: practicar de 1 × 1 a 1 × 10 en Aventura`) completa el recorrido de la Tabla del 1 antes de pasar a la Tabla del 2 (`#265`).

## What Changes
- **Práctica explícita de `1 × 1 … 1 × 10` en Mundo Manzana dentro de rondas cortas de Aventura:**
  - Mantener explícitamente la experiencia de **Mundo Manzana** reutilizando los recursos visuales de la escena (`manzana.svg`, `plato.svg`, la estrella) y las actividades/checkpoint vigentes (sin crear un modo nuevo, un motor nuevo, un mapa nuevo ni modificar mundos siguientes).
  - Ninguna escena de **Mundo Manzana** (`js/tabla-1-scene.js`, `js/tabla-1-commute-scene.js` ni la práctica `1 × b`) debe exponer «Fola» en texto visible, audio de interfaz ni nombres accesibles (`alt="Fola"`): usar `alt=""` si la imagen de la estrella es decorativa o su descripción localizada («la estrella») si aporta información, conservando archivos, clases, catálogo e IDs internos no expuestos al jugador y sin regenerar audios.
  - Presentar operaciones explícitas `1 × b` (`b = 1..10`) visibles, con una sola consigna y un gesto o elección claros, sin dropdowns ni botones primarios competidores.
  - Nunca mostrar el resultado antes del intento; si se ofrece apoyo visual o suma, debe ayudar a interpretar la operación sin revelar la opción correcta.
  - Un acierto tras corregir completa la práctica y cubre la operación, pero no se registra como acierto inicial ni acredita dominio.
- **Cobertura local por perfil y reanudación independiente de `#262` y `#272`:**
  - Guardar localmente por perfil/namespace las operaciones `1 × 1 … 1 × 10` practicadas con evidencia directa de multiplicación (separado del cálculo de dominio clásico).
  - Al retomar o iniciar otra ronda de Tabla del 1 en Aventura, proponer primero los factores pendientes (`1..10`).
  - No deducir que `#272` terminó solo por haber completado `#262`:
    - Si `#262` quedó a medias, retomar `#262` desde su checkpoint.
    - Si `#262` terminó y `#272` quedó a medias, retomar `#272` desde su checkpoint sin repetir `#262`.
    - Si `#262` terminó y `#272` no empezó, ofrecer `#272` sin repetir `#262`.
    - Solo cuando ambos (`#262` y `#272`) se completaron en el perfil, pasar directamente a la práctica pendiente `1 × 1 … 1 × 10` sin repetirlos.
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
