# Tasks

## 1. Plan y generación determinista

- [x] 1.1 Inspeccionar los escritores/lectores del plan v2 y delimitar el caso de plan nuevo, fase `warming`, índice 0 y `multiplicacion-template-1`; verificar con una prueba que un plan guardado con otra plantilla conserva su payload.
- [x] 1.2 Integrar la selección del segundo factor determinista y tres opciones numéricas válidas en el generador existente, con producto único, rango 1–100 y orden estable; verificar tablas 1–10 y múltiples semillas mediante pruebas unitarias.
- [x] 1.3 Registrar la decisión de actividad sin introducir persistencia por ejercicio, estrellas, recompensas ni cambios de dominio; verificar que los campos de plan/actividad existentes siguen siendo compatibles.

## 2. Tarjeta de Aventura y transición

- [x] 2.1 Renderizar en la tarjeta existente el orden fase, consigna, operación, opciones, feedback y acciones para la actividad inicial; verificar que no se crea una ruta alternativa ni se muestra el motivo interno de selección.
- [x] 2.2 Implementar la validación por producto, el estado pendiente/error/acertada y la conservación de operación/opciones durante reintentos; verificar error sin avance, mensaje sin solución y opciones aún activas.
- [x] 2.3 Deshabilitar `Continuar` antes del acierto, bloquear respuestas después del acierto y proteger el manejador contra activaciones prematuras o duplicadas; verificar avance único al siguiente índice y limpieza del feedback anterior.
- [x] 2.4 Mantener intactos `Omitir`, los retos opcionales y las actividades/fases no cubiertas; verificar su suite separada sin convertir el primer ejercicio en opcional.

## 3. Localización y accesibilidad visual

- [x] 3.1 Añadir las claves de consigna, estado pendiente, reintento, confirmación y acción a los catálogos `es-419`, `pt-BR` y `en-US`, con parámetros declarados y equivalentes naturales; verificar el contrato de i18n y que la solución no aparece antes del acierto.
- [x] 3.2 Usar botones nativos con nombre/foco accesibles y una región de estado anunciable sin depender del color; verificar activación por toque, Tab, Enter y Espacio y feedback textual.
- [x] 3.3 Ajustar estilos únicamente dentro de la tarjeta para conservar los componentes existentes, legibilidad y ausencia de overflow horizontal a 360 px; verificar viewport 360 px, tablet y escritorio.

## 4. Pruebas, trazabilidad y evidencia

- [x] 4.1 Actualizar `tests/adventure-orchestration-e2e.test.js` para reemplazar la regresión que saltaba `warming` y cubrir los cuatro escenarios del issue mediante interacción real de Chromium, incluyendo intento bloqueado, error, acierto y respuesta posterior ignorada.
- [x] 4.2 Extender pruebas unitarias/contractuales del orquestador, generador, localización y accesibilidad para unicidad/rango, determinismo, sesiones históricas, estados y teclado; verificar que fallen con el comportamiento anterior.
- [x] 4.3 Adaptar el smoke/E2E para usar `MULTIPLO_STAGING_URL` cuando exista y servidor local en caso contrario, sin llamar manejadores para sustituir interacción; verificar red externa bloqueada y ausencia de llamadas a GitHub Pages/API pública.
- [x] 4.4 Actualizar `docs/TRACEABILITY.md` con el issue, requisitos, escenarios y pruebas del Change sin modificar specs canónicas durante Apply; verificar la referencia cruzada completa.
- [x] 4.5 Ejecutar y registrar `node --test --test-concurrency=1 tests/adventure-orchestration-e2e.test.js`, `npm run test:e2e` y las pruebas unitarias/contractuales afectadas en Chromium local; guardar SHA, comandos, resultados y capturas inicial/reintento/acierto para PR1.
- [x] 4.6 Dejar documentada la verificación `POST_PR1_E2E_PENDING` para `e2e-staging` posterior al merge de PR1, sin desplegar manualmente ni declarar esa evidencia antes de que el workflow pruebe el SHA exacto.
