# Tasks

## 1. Contrato y selección de actividades

- [x] 1.1 Inspeccionar el payload generado por #135 y definir la guardia de elegibilidad para la plantilla de producto en cualquier fase/índice de un plan nuevo.
- [x] 1.2 Añadir pruebas unitarias/contractuales para producto en Entrenamiento y Cierre, determinismo de opciones, reintento estable y exclusión de payloads de otras familias.
- [x] 1.3 Verificar que planes históricos o payloads incompletos no se reclasifican ni reciben un resultado de producto.

## 2. Tarjeta y transición de Aventura

- [x] 2.1 Reutilizar la tarjeta de #135 para renderizar actividades compatibles fuera de `warming`/índice 0, conservando fase, actividad y acciones existentes.
- [x] 2.2 Mantener el estado pendiente/error/acierto, bloquear `Continuar` antes del acierto y conservar operación/opciones durante los reintentos.
- [x] 2.3 Limpiar feedback textual y anunciable al cambiar de actividad y proteger el avance contra activaciones prematuras o duplicadas.
- [x] 2.4 Confirmar que actividades de otras familias mantienen su tratamiento, controles y evidencia sin pasar por el adaptador de producto.

## 3. Pruebas de navegador y accesibilidad

- [x] 3.1 Añadir una prueba E2E de la ruta normal que falle y acierte una actividad obligatoria de Entrenamiento y otra de Cierre usando controles visibles, sin llamar handlers directamente.
- [x] 3.2 Añadir la regresión negativa para una familia no soportada y comprobar ausencia de presentación/acierto de multiplicación.
- [x] 3.3 Verificar teclado/toque, foco, feedback anunciable, viewport de 360 px y ausencia de overflow, manteniendo el fallback de texto existente.
- [x] 3.4 Mantener soporte de `MULTIPLO_STAGING_URL`, servidor local por defecto y red externa bloqueada; no ejecutar staging LAN antes de PR1.

## 4. Evidencia y entrega

- [x] 4.1 Actualizar `docs/TRACEABILITY.md` con A02, escenarios, pruebas y dependencia #135 sin modificar specs canónicas durante Apply.
- [x] 4.2 Ejecutar y registrar pruebas unitarias/contractuales afectadas, E2E enfocado y suites declaradas proporcionales con Chromium local; guardar comandos, SHA, resultados y capturas/clip del recorrido.
- [x] 4.3 Ejecutar validación OpenSpec y `git diff --check`; documentar límites, red bloqueada y `POST_PR1_E2E_PENDING` para el SHA posterior al merge.
