# Tasks

## 1. Preparar dependencia y fixtures ingleses

- [x] 1.1 Verificar en la evidencia del candidato que el PR de #84 está integrado y registrar el commit/precondición; si falta, producir el bloqueo FIFO sin ejecutar el QA (#85).
- [x] 1.2 Reutilizar la matriz, manifiestos y fixtures locales de #84 y definir el filtro exclusivo `en-US`; comprobar que la preparación no descarga, reimporta, reconta ni accede a TSV/MP3 remotos.
- [x] 1.3 Añadir fixtures sintéticos positivos y negativos para claves ausentes, placeholders/parámetros, cadenas mezcladas y `audio_id` de otro locale; verificar diagnósticos con vista, clave/ID y locale.

## 2. Validar contrato inglés y degradación de audio

- [x] 2.1 Implementar la prueba unitaria del recorrido `en-US` para vistas, eventos, fases, familias, perfiles, gestos, matemática, lenguaje infantil, `lang`, accesibilidad y modo invitado; verificar que no se ejecuta QA `es-419` ni `pt-BR`.
- [x] 2.2 Añadir casos unitarios de mute, offline, autoplay rechazado, clip ausente/inválido y fallo de red; verificar texto inglés accesible, continuidad, ausencia de reintentos agresivos y diagnóstico exacto de URL/`audio_id`/locale/error.
- [x] 2.3 Verificar que el inventario aprobado de 1.923 MP3 no se cuenta ni audita y que no se producen, sintetizan, transcriben o sustituyen audios; mantener TSV y MP3 como fuentes independientes.

## 3. Ejecutar recorrido real en navegador local

- [x] 3.1 Asignar al ejecutor Chromium local el E2E del recorrido invitado `en-US` con red externa bloqueada; verificar ausencia de mezcla, claves faltantes, parámetros inválidos, audio cruzado y llamadas a sitios públicos/API/TSV/Drive.
- [x] 3.2 Ejecutar la matriz observable en viewport de 360 px, tablet y escritorio con teclado, toque y árbol de accesibilidad; verificar foco, controles, ausencia de overflow y alternativa funcional sin depender de audio.
- [x] 3.3 Capturar resultados reproducibles, viewports, fixtures, comandos, códigos de salida y cualquier bloqueo; verificar que las capturas son del entorno local y no de la URL pública.

## 4. Dictamen y entrega

- [x] 4.1 Generar el informe independiente de #85 con un único dictamen `APTO` o `NO APTO` para `en-US`, incluyendo evidencia realizada, no ejecutada y bloqueos; no presentarlo como resultado de otro locale, certificación de aprendizaje, producción o despliegue.
- [x] 4.2 Actualizar la trazabilidad al Request #85, su dependencia #84 y el fragmento de #61, y preparar el PR único del issue; verificar que no se modifican infraestructura, Pages, DNS, workflows, API, otros repositorios, mini me ni #11.
- [x] 4.3 Ejecutar las comprobaciones pertinentes declaradas en `package.json` y validar los artefactos OpenSpec con la CLI nativa; registrar comandos y resultados reales antes de solicitar revisión.
