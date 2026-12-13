# Tasks

## 1. Preparación y fuentes de evidencia

- [x] 1.1 Confirmar que el PR de #85 está integrado en el candidato y localizar sus dictámenes y fixtures sin ejecutar nuevamente las matrices completas; verificar con una inspección reproducible de referencias y registrar cualquier bloqueo concreto.
- [x] 1.2 Definir fixtures sintéticos aislados para un perfil con progreso, evaluación, preferencia de locale y audio controlable; verificar que no contienen datos infantiles reales ni realizan solicitudes externas.

## 2. Cambio de locale y estado transversal

- [x] 2.1 Implementar o ajustar la comprobación de preferencia manual, navegador soportado y fallback a `en-US`; verificar precedencia, locale lógico, atributo `lang` y rechazo de valores no autorizados para `es-419`, `pt-BR` y `en-US`.
- [x] 2.2 Cubrir el cambio de idioma en tiempo real y la recarga del mismo namespace; verificar que progreso y evaluación permanecen idénticos, que la preferencia se conserva y que solo cambia el contenido localizado.
- [x] 2.3 Ejecutar la comprobación de navegador con Chromium local en el recorrido invitado y en un perfil sintético; verificar foco, toque/teclado y ausencia de navegación a la red externa.

## 3. Audio y degradación accesible

- [x] 3.1 Añadir un mock local o adaptador de prueba que exponga inicio, cancelación y finalización de audio sin crear MP3 ni usar TTS/STT; verificar que un cambio de locale cancela el audio anterior y evita solapamientos.
- [x] 3.2 Cubrir audio ausente, silenciado, rechazado y fallido; verificar texto equivalente del locale activo, continuidad, foco, repetición explícita y ausencia de reintentos agresivos.

## 4. Consolidación y diagnóstico

- [x] 4.1 Implementar la consolidación de los dictámenes independientes de #83, #84 y #85, conservando un resultado por locale y propagando `NO APTO` a la conclusión global; verificar el caso con un dictamen no apto y el caso sin cobertura suficiente.
- [x] 4.2 Implementar el registro de defecto con URL cuando exista, ID, locale y error, separando acceso/transporte, catálogo/asociación y TSV; verificar que un fallo de TSV no se infiere del catálogo local.
- [x] 4.3 Generar el informe de aceptación con comandos, resultados, faltantes, límites y bloqueos reales; verificar que no reimporta, reaudita ni vuelve a contar el lote aprobado de 1.923 MP3.

## 5. Verificación y entrega

- [x] 5.1 Ejecutar las pruebas unitarias nuevas y regresiones pertinentes con red externa bloqueada y datos sintéticos; verificar y registrar comandos, códigos de salida y resultados observados.
- [x] 5.2 Ejecutar la prueba E2E local con el ejecutor Chromium configurado en los viewports pertinentes; verificar cambio de locale, recarga, persistencia, cancelación/fallback de audio, invitado y responsive.
- [x] 5.3 Revisar trazabilidad de cada escenario de `integrated-acceptance-language-switching` al issue #86 y al predecesor #85; verificar que la entrega no declara despliegue, eficacia clínica/pedagógica ni trabajo no realizado.
