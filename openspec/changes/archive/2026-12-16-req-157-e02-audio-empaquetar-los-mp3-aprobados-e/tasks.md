# Tasks

## 1. Contrato de entrada y fixtures

- [x] 1.1 Inventariar el empaquetador local, su allowlist, las rutas actuales de efectos WAV y la salida `dist/pages`; verificar el inventario con una inspección reproducible de `scripts/build-pages-artifact.mjs`, `package.json` y los manifests existentes (Request #157, `static-audio-artifact-packaging`).
- [x] 1.2 Conectar el build al manifiesto certificado de #156 sin crear un segundo catálogo; verificar con fixtures locales que cada entrada conserva `locale`, `audio_id`, ruta relativa y hash esperado para `es-419`, `pt-BR` y `en-US`.
- [x] 1.3 Preparar fixtures sintéticos de éxito con 641 MP3 por locale, tres manifiestos concordantes y los cuatro WAV de efectos; verificar conteo 1.923, unicidad y clasificación separada sin usar activos remotos.
- [x] 1.4 Preparar fixtures negativos de MP3 ausente, manifiesto ausente, asociación extra, ruta insegura y entorno ZIP-only con los 490 WAV Fola; verificar que cada caso conserva locale/ID/ruta y diagnóstico estable.

## 2. Empaquetado y validación del artefacto

- [x] 2.1 Extender la allowlist del empaquetador para copiar los MP3 editoriales y manifiestos con rutas estáticas relativas, manteniendo los cuatro WAV de efectos; verificar que no se incorporan archivos fuera de las extensiones y directorios permitidos.
- [x] 2.2 Implementar la construcción en salida temporal y validación post-build antes de presentar `dist/pages` como apto; verificar que una validación fallida no deja evidencia de paquete aprobado ni modifica los originales certificados de #156.
- [x] 2.3 Validar desde el artefacto producido exactamente 641 MP3 por locale, 1.923 en total, manifiestos concordantes, hashes/rutas seguras y ausencia de duplicados; verificar el caso positivo con una prueba de contrato reproducible.
- [x] 2.4 Mantener y verificar las cuatro rutas de efectos WAV sin sumarlas al conteo editorial; verificar explícitamente que los 490 WAV Fola históricos no satisfacen el conteo MP3 ni ocultan un efecto o MP3 faltante.
- [x] 2.5 Añadir la prueba negativa que falla contra la línea base y pasa con el cambio cuando falta un MP3 o manifiesto, y cuando solo existe el ZIP histórico; verificar que el error identifica la causa y no genera evidencia apta.

## 3. Pruebas del artefacto y evidencia pre-PR

- [x] 3.1 Añadir prueba positiva de build que abra e inspeccione el artefacto generado, incluyendo todos los locales, manifiestos, MP3 y efectos; ejecutar el comando unitario/contrato específico del Change con red externa bloqueada y registrar conteos y exit code.
- [x] 3.2 Ejecutar un check Chromium local contra un servidor cuya raíz sea exactamente `dist/pages`, con solicitudes externas bloqueadas; verificar que las rutas relativas del manifiesto y los efectos se resuelven desde el artefacto producido, sin navegar a Pages ni a `api.pilopia.com`.
- [x] 3.3 Ejecutar las regresiones unitarias, de contrato y E2E locales declaradas por el repositorio junto con las pruebas específicas de #156 y #157; registrar SHA, comandos, resultados, fallos reales y ausencia de tráfico externo.
- [x] 3.4 Ejecutar `openspec validate --change req-157-e02-audio-empaquetar-los-mp3-aprobados-e --strict` y revisar que proposal, delta, design y tasks son coherentes, que cada Requirement tiene escenarios y que no hay tareas post-Apply/PR1/post-merge.
