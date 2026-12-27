# Proposal

## Why
Después del cierre de la introducción de la Tabla del 1 (`#262`), los dos primeros retos de práctica en Aventura vuelven a un formulario (`agrupaciones-template-1`) con selector `<select>` («Grupo 1» con una sola opción), jerga administrativa, botones que compiten y desplazamiento vertical para completar una sola acción, además de pasar de varios grupos de una pieza a un grupo con varias piezas sin enseñar la relación. El Issue `#272` (`[UX infantil] Tabla del 1: del reparto a 6 × 1 = 1 × 6`) reemplaza únicamente ese tramo con un puente visual jugable que muestra cómo dos distribuciones distintas (`6 × 1` y `1 × 6`) conservan el mismo total (`6`), seguido de una comprobación de transferencia con otra cantidad (`4` manzanas).

## What Changes
- Reemplazar únicamente los dos retos de formulario que siguen inmediatamente a la introducción (`tabla-1-scene-v1`) por un tramo jugable secuencial de una acción por pantalla:
  1. **Salida de celebración (`#262`):** sustituir el cierre ambiguo por una acción que anuncie claramente que se sigue jugando («Seguir jugando»).
  2. **Reparto de `6` manzanas (`6 × 1 = 6`):** presentar `6` platos reconocibles visualmente incluso vacíos y la consigna corta «Pon una manzana en cada plato» con toque, arrastre táctil/ratón (`touch-action: none`, cancelación limpia con `pointercancel`) y teclado; al completar, vincular lo que ve con `6 × 1 = 6` y mostrar la única acción principal «Juntar».
  3. **Juntar en un plato (`1 × 6 = 6` y `6 × 1 = 1 × 6`):** al pulsar «Juntar», mover las mismas `6` manzanas a un plato grande, mostrar `1 × 6 = 6` y luego `6 × 1 = 1 × 6` explicando que cambió la distribución, no el total.
  4. **Transferencia con otra cantidad (`4` manzanas):** pedir que prediga cuántas manzanas quedarán al juntarlas, permitiendo corregir sin reiniciar ni perder avance, y vincular las escenas con sus operaciones distinguiendo explícitamente «¿cómo están repartidas?» de «¿cuántas hay?» (sin marcar como falso el mismo resultado escrito con factores al revés).
- **Criterio visual aprobado para el producto final:** los platos deben reconocerse como platos sin leer la palabra, incluso vacíos (ilustración/recurso coherente con Múltiplo, borde visible y centro diferenciado, nunca óvalos planos genéricos de maqueta); la manzana debe verse sobre el plato sin confundirse con el borde; distinguir platos vacíos, platos con una manzana y el plato donde se juntan todas.
- **Móvil `360 × 740` sin scroll:** cada pantalla del tramo —incluidos gestos táctiles, cancelación y estados de error— debe caber completa sin scroll horizontal ni vertical, sin dropdowns ni botones primarios competidores, conservando el progreso al salir/recargar y con textos en `es-419`, `pt-BR` y `en-US`.

## Capabilities

### New Capabilities
- *(Ninguna — se extiende la capacidad existente de Aventura).*

### Modified Capabilities
- `adventure-continuous-orchestration`: Reemplazar los dos primeros retos de formulario posteriores a `tabla-1-scene-v1` en Tabla del 1 por el puente jugable `6 × 1 = 1 × 6` y su transferencia con `4` manzanas, cumpliendo ilustración reconocible de platos (incluso vacíos), `360 × 740` sin scroll en todos los estados (incluido error), toque/arrastre/teclado sin desplazamiento de página y persistencia local trilingüe.

## Impact
- **Código afectado (al ejecutar `apply`):** `js/adventure-orchestrator.js`, `js/app.js`, `js/session-recovery.js`, `js/adventure-audio.js`, `js/tabla-1-scene.js`, nuevo módulo de escena `js/tabla-1-commute-scene.js`, recurso/ilustración de plato en `assets/objects/` o SVG coherente, `css/styles.css`, contratos i18n (`es-419`, `pt-BR`, `en-US`) y pruebas unitarias/E2E locales (sin afectar E2E existentes de staging).
- **Fuera de alcance explícito:** no tocar `#273` (bug de cierre clásico), no tocar `#274` (práctica `1 × 1` a `1 × 10`), no tocar `#265`–`#268`, Inicio/splash, área adulta, backend ni generar audios nuevos.
- **Estado de autorización:** maqueta local aprobada por Silverio; esta propuesta queda lista para revisión antes de ejecutar `apply`. No fusionar ni desplegar.
