# Tasks

## 1. Preparar el alcance y fixtures portugueses

- [x] 1.1 Verificar en la evidencia del candidato que el PR de #83 está integrado y registrar el commit/precondición; si falta, producir el bloqueo FIFO sin ejecutar el QA (#84, requisito de dependencia).
- [x] 1.2 Reutilizar la matriz, manifiestos y fixtures locales de #83 y definir el filtro exclusivo `pt-BR`; verificar que la preparación no descarga, reimporta, reconta ni accede a TSV/MP3 remotos.
- [x] 1.3 Añadir fixtures sintéticos positivos y negativos para claves ausentes, placeholders/parámetros, cadenas mezcladas y `audio_id` de otro locale; verificar diagnósticos con vista, clave/ID y locale.

## 2. Validar contrato portugués y degradación de audio

- [x] 2.1 Implementar la prueba unitaria del recorrido `pt-BR` para vistas, eventos, fases, familias, perfiles, gestos, matemática, lenguaje infantil, `lang`, accesibilidad y modo invitado; verificar que no se ejecuta el QA `es-419`.
- [x] 2.2 Añadir casos unitarios de mute, offline, autoplay rechazado, clip ausente/inválido y fallo de red; verificar texto portugués accesible, continuidad, ausencia de reintentos agresivos y diagnóstico exacto de URL/`audio_id`/locale/error.
- [x] 2.3 Verificar que el inventario aprobado de 1.923 MP3 no se cuenta ni se audita y que no se producen, sintetizan, transcriben o sustituyen audios; verificar que TSV y MP3 permanecen fuentes independientes.

## 3. Ejecutar recorrido real en navegador local

- [x] 3.1 Asignar al ejecutor Chromium local el E2E del recorrido invitado `pt-BR` con red externa bloqueada; verificar ausencia de mezcla, claves faltantes, audio cruzado y llamadas a sitios públicos/API/TSV/Drive.
- [x] 3.2 Ejecutar la matriz observable en viewport de 360 px, tablet y escritorio con teclado, toque y lector/árbol de accesibilidad; verificar foco, controles, ausencia de overflow y alternativa funcional sin depender de audio.
- [x] 3.3 Capturar resultados reproducibles, semillas cuando apliquen, viewports, fixtures, comandos, códigos de salida y cualquier bloqueo; verificar que las capturas son del entorno local y no de la URL pública.

## 4. Dictamen y entrega

- [x] 4.1 Generar el informe independiente de #84 con un único dictamen `APTO` o `NO APTO` para `pt-BR`, incluyendo evidencia realizada, no ejecutada y bloqueos; verificar que no se presenta como resultado de otro locale, certificación de aprendizaje, producción o despliegue.
- [x] 4.2 Actualizar la trazabilidad al Request #84, su dependencia #83 y el fragmento de #61, y preparar el PR único del issue; verificar que no se modifican infraestructura, Pages, DNS, workflows, API, otros repositorios, mini me ni #11.
- [x] 4.3 Ejecutar las comprobaciones declaradas pertinentes de `package.json` y validar los artefactos OpenSpec con la CLI nativa; registrar comandos y resultados reales antes de solicitar revisión.
