# Tasks

## 1. Preparación y fuentes aprobadas

- [x] 1.1 Revisar los módulos y fixtures de #75–#77 (`js/editorial-manifest-importer.js`, `js/request-77-audio.js`, `tests/request-75-manifest.js`, `tests/request-76-audio.js`, `tests/request-77-audio.js`) y registrar los callers/writers reutilizados; verificar que no se introduce una segunda frontera de importación.
- [x] 1.2 Preparar el fixture local del TSV y del lote `en-US` con 641 registros, conservando ID, texto, contexto, URL de origen disponible y datos de integridad; verificar que las pruebas no abren Drive, la URL pública, la API común ni otro destino externo.

## 2. Importación e integridad del lote en-US

- [x] 2.1 Extender el manifiesto/importador existente para aceptar el lote `en-US` sin recontar el inventario global ni modificar manifiestos `es-419` o `pt-BR`; verificar con una prueba que el lote esperado contiene exactamente 641 entradas.
- [x] 2.2 Implementar o conectar la validación por entrada de ID, texto, contexto, decodificación, hash, duración y ruta local; verificar casos válidos y discrepancias deterministas con diagnóstico de URL, ID, locale y error.
- [x] 2.3 Mantener la separación entre la lectura editorial del TSV y la resolución local de audio; verificar con mocks y bloqueo de red que QA no accede a fuentes remotas ni produce, sintetiza o transcribe audio.

## 3. Completitud editorial y mapeo de voz

- [x] 3.1 Integrar las entradas `en-US` validadas en la cobertura inglesa y en la matriz de eventos existente, preservando texto/contexto y rutas estables; verificar que una cobertura incompleta no se marca completa.
- [x] 3.2 Verificar que cada evento inglés resuelve únicamente su `audio_id` y locale y que un recurso faltante mantiene el texto equivalente sin sustituir idioma; ejecutar regresiones que demuestren que ES/PT no cambian.
- [x] 3.3 Registrar los recursos no resolubles con URL, ID, locale y error concreto, sin inventar archivos de reemplazo; verificar la forma exacta del diagnóstico en pruebas unitarias.

## 4. Reproducción en-US y cancelación

- [x] 4.1 Conectar `en-US` al reproductor de narración mediante el resolver i18n existente, respetando preferencia manual, navegador, país ya disponible y fallback English; verificar que no aparece selector, geolocalización ni algoritmo paralelo.
- [x] 4.2 Asegurar que una nueva solicitud o cambio de idioma cancela el clip anterior, mantiene una sola reproducción activa e ignora callbacks obsoletos; verificar solicitudes consecutivas y cambio de locale sin solapamiento.
- [x] 4.3 Conservar el fallback textual en inglés y el flujo invitado ante URL inválida, clip corrupto, ausencia o rechazo de `play()`; verificar que no hay reintento automático agresivo y que el juego continúa.

## 5. QA local reproducible

- [x] 5.1 Añadir o actualizar pruebas unitarias de manifiesto, completitud, mapping, diagnóstico, fallback y cancelación para los escenarios del Change; verificar con `npm run test:unit` y guardar el resultado real.
- [x] 5.2 Implementar y ejecutar el chequeo E2E local con el ejecutor Chromium configurado para evento inglés válido, error inglés, cambio de idioma durante reproducción y continuidad textual; verificar viewport/flujo observable y red externa bloqueada.
- [x] 5.3 Ejecutar las pruebas E2E declaradas pertinentes para audio, manifiesto, i18n y contrato editorial (`npm run test:e2e` o el subconjunto reproducible) y confirmar que no se modifican otras rutas de idioma; registrar comandos, resultados y fallos concretos.

## 6. Cierre trazable

- [x] 6.1 Revisar el diff contra la propuesta, los cuatro deltas y el diseño; verificar que no hay cambios en infraestructura, Pages, DNS, workflows, base path, API, otros repositorios, mini me, despliegue o datos infantiles reales.
- [x] 6.2 Ejecutar validación nativa de OpenSpec y actualizar la matriz de trazabilidad/PR con issue #78, escenarios cubiertos, evidencia real y cualquier bloqueo de insumos; verificar que no se declara completado lo que no se ejecutó.
