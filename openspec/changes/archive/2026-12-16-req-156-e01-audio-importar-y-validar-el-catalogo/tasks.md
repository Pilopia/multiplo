# Tasks

## 1. Contrato y fixtures

- [x] 1.1 Inventariar los puntos de entrada y salidas de los importadores #75–#78 y verificar que el delta usa `editorial-manifest-importer` sin crear una segunda fuente de manifiestos.
- [x] 1.2 Preparar fixtures sintéticos positivos para los tres locales y verificar que representan 641 filas/archivos por locale, con nombres, bytes, hashes y formato MP3 deterministas.
- [x] 1.3 Preparar fixtures negativos de vacío, duplicado, ausencia, permiso, nombre no coincidente y formato inválido, y verificar que cada caso conserva locale, ID, ruta y causa.

## 2. Validación y manifiesto

- [x] 2.1 Extender la validación por `locale`/`audio_id` para exigir exactamente 641 asociaciones únicas por locale y verificar el rechazo de conteos parciales y duplicados.
- [x] 2.2 Aplicar las comprobaciones individuales de existencia, no vacío, lectura, nombre/ruta, formato MP3, bytes y SHA-256, verificando que ningún defecto certifica el lote.
- [x] 2.3 Generar el manifiesto ordenado y reproducible con locale, ID, ruta local, bytes, hash y campos editoriales existentes; verificar reimportación idempotente y ausencia de sobrescritura.
- [x] 2.4 Distinguir en el resultado evidencia de fixture frente a importación real y verificar que el modo local no realiza solicitudes a Drive, la API pública ni otros destinos externos.

## 3. Pruebas y evidencia pre-PR

- [x] 3.1 Añadir la prueba negativa que falla contra la línea base y pasa tras el cambio para impedir certificación ante un defecto del catálogo.
- [x] 3.2 Añadir la prueba positiva que verifica los tres locales, 1.923 asociaciones únicas y equivalencia de manifiestos; ejecutar el comando unitario/contrato declarado por el repositorio y registrar resultado.
- [x] 3.3 Ejecutar la suite relevante local con red externa bloqueada, revisar que el juego/fallback no depende del catálogo real y registrar SHA, comandos, resultados y diagnósticos sin afirmar despliegue.
- [x] 3.4 Ejecutar la validación nativa de OpenSpec y comprobar que proposal, delta de spec, design y tasks son coherentes y que no se incluyeron tareas post-Apply/PR1/post-merge.
