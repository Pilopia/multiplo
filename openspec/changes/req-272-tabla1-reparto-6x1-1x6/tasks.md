# Tasks

## 0. Validación previa de maqueta jugable (completada)

- [x] 0.1 Construir y validar la maqueta jugable local desde Nueva aventura en `360 × 740` con sonido apagado (`repartir6` → `6 × 1 = 6` → `Juntar` → `1 × 6 = 6` y `6 × 1 = 1 × 6` → transferencia con `4` manzanas con error/corrección y `pointercancel`), aprobada por Silverio.

## 1. Ilustración final de platos, modelo puro y persistencia

- [x] 1.1 Incorporar ilustración/SVG de plato coherente con Múltiplo (borde visible y centro diferenciado, reconocible vacío, con una manzana sobre el centro y en plato grande al juntar), sustituyendo óvalos planos de maqueta.
- [x] 1.2 Implementar y probar de forma unitaria el componente `js/tabla-1-commute-scene.js` (transiciones `repartir6` → `ver6x1` → `juntar1x6` → `predecir4` → `emparejar4`, corrección sin reiniciar, `pointercancel` sin alterar progreso y serialización/restauración).
- [x] 1.3 Integrar `tabla-1-commute-v1` en `js/adventure-orchestrator.js` (reemplazando únicamente los dos retos de formulario posteriores a `tabla-1-scene-v1` en Tabla del 1, sin tocar `#273` ni `#274`), `js/session-recovery.js` y `js/adventure-audio.js`, y actualizar la salida de celebración de `js/tabla-1-scene.js` a «Seguir jugando».

## 2. Interfaz móvil `360 × 740` sin scroll e i18n trilingüe

- [x] 2.1 Integrar el renderizado y estilos en `js/app.js` y `css/styles.css` ocultando chrome redundante durante el tramo para garantizar `scrollWidth <= 360` y `scrollHeight <= 740` en todos los pasos (incluidos errores y áreas cómodas de toque/arrastre), sin dropdowns ni botones primarios competidores.
- [x] 2.2 Añadir todas las claves de texto y accesibilidad del tramo en `es-419`, `pt-BR` y `en-US` en `js/i18n-contract.js` / diccionarios del juego.

## 3. Verificación E2E privada, regresión y revisión

- [x] 3.1 Añadir y ejecutar prueba E2E local en Chromium móvil (`360 × 740`) con puntero táctil, sonido apagado y red externa bloqueada recorriendo desde Nueva aventura todo el `#272` (incluyendo error en predicción, error en emparejamiento, `pointercancel`, recarga/recuperación y verificación en `es-419`, `pt-BR` y `en-US`), comprobando ausencia de scroll y captura de estados.
- [x] 3.2 Verificar compatibilidad con `npm test` y `npm run test:e2e:staging` (en local) sin romper pruebas existentes ni activar `#272` fuera de su alcance, dejando evidencia en PR para revisión independiente antes de fusionar o desplegar.
