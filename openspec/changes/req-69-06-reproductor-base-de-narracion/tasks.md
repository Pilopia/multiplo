# Tasks

## 1. Preparación y contrato local

- [x] 1.1 Confirmar que el PR de #68 está integrado y registrar el commit/base usada antes de tocar el reproductor; verificarlo con `git log` local y la evidencia del Change.
- [x] 1.2 Identificar el módulo de audio y el evento de cambio de locale existentes, y documentar los puntos exactos de integración sin crear un segundo resolver i18n; verificarlo con búsqueda local y revisión de los tests relacionados.
- [x] 1.3 Definir fixtures sintéticos de `audio_id` × locale para `es-419`, `pt-BR` y `en-US`, incluyendo ausencia y corrupción, sin importar MP3 ni consultar red; verificar que los fixtures no salen del repositorio ni hacen solicitudes externas.

## 2. Reproductor base de narración

- [x] 2.1 Implementar la resolución inyectable por `audio_id` y locale y la fábrica de reproducción local, sin mapeo de eventos ni dependencias externas; verificar el recurso exacto solicitado con pruebas unitarias.
- [x] 2.2 Implementar el ciclo de vida de una sola voz activa, cancelando la anterior en nueva solicitud, evento, ruta y locale; verificar que nunca quedan dos reproducciones activas en los escenarios de solapamiento.
- [x] 2.3 Implementar generación/token de solicitud para ignorar callbacks tardíos de clips cancelados; verificar finalización y error tardíos sin mutar el estado vigente.
- [x] 2.4 Implementar resultados controlados para recurso ausente, corrupto, URL inválida y rechazo de `play()`, con URL cuando exista, `audio_id`, locale y error concreto; verificar que el texto y la navegación continúan y no hay reintentos automáticos.

## 3. Integración con locale y regresiones

- [x] 3.1 Conectar el evento de cambio de locale de #59 para cancelar la narración activa antes de la transición, conservando locale lógico/operativo y fallback textual; verificarlo con una prueba de integración local.
- [x] 3.2 Añadir regresiones para el modo invitado, silencio/fallback existente y ausencia de llamadas a API, Drive, TSV, carpeta MP3 o servicios TTS/STT; verificar con mocks y red externa bloqueada.
- [x] 3.3 Mantener fuera de alcance controles, mapeo de eventos, infraestructura, Pages, workflows, base path, despliegue y datos infantiles reales; verificar el diff del Change y una revisión de rutas de red en las pruebas.

## 4. Verificación y entrega

- [x] 4.1 Ejecutar las pruebas unitarias pertinentes declaradas en `package.json` y registrar comandos, resultados, fixtures y fallos controlados; verificar que los resultados son reproducibles localmente.
- [x] 4.2 Ejecutar la comprobación de integración/E2E local solo si el consumidor existente requiere navegador, usando el ejecutor Chromium configurado, servidor local y red bloqueada; verificar observables de cancelación, fallback y ausencia de solapamiento.
- [x] 4.3 Revisar trazabilidad al Request #69 y actualizar únicamente los contratos afectados, incluyendo Gherkin en español y evidencia de QA; verificar `openspec validate --strict` y el estado final del Change antes del PR.
- [x] 4.4 Preparar el PR del issue #69 con la evidencia real y dejar explícito que no se desplegó ni se comprobaron MP3 concretos; verificar que el alcance no reabre #53/#54 completo, #11 ni incrementos #75–78.
