# Tasks

## 1. Contrato y fixtures de entrada

- [x] 1.1 Confirmar que el PR de Request #74 está integrado y registrar la dependencia FIFO en la trazabilidad; verificarlo con el estado Git/Change disponible y sin ejecutar #60 completo ni #76–#78.
- [x] 1.2 Definir el esquema JSON canónico del manifiesto, sus estados, provenance, `catalog_version` y orden estable por `locale`/`audio_id`; verificarlo con un fixture válido que contenga todos los campos requeridos.
- [x] 1.3 Crear fixtures sintéticos mínimos de TSV y MP3 por `es-419`, `pt-BR` y `en-US`, incluidos texto, contexto/evento y asociación válida; verificar que no contienen datos infantiles ni recursos descargados del lote aprobado.

## 2. Importador y validación local

- [x] 2.1 Implementar la lectura determinista del TSV y la asociación por `locale`/`audio_id` sin alterar ni sobrescribir archivos fuente; verificarlo comparando hashes y bytes antes y después de importar.
- [x] 2.2 Implementar cálculo de SHA-256, bytes, formato y `duration_ms`, junto con la validación de decodificación; verificar aceptación de un MP3 válido y rechazo del fixture corrupto con diagnóstico concreto.
- [x] 2.3 Implementar rechazo de TSV inválido, `audio_id` ambiguo, asociación ausente y hash inconsistente sin elegir sustitutos; verificar cada caso con pruebas unitarias y comprobar que no aparece un archivo alternativo.
- [x] 2.4 Hacer la serialización del manifiesto estable y libre de duplicados; verificar que dos ejecuciones idénticas producen byte-a-byte el mismo manifiesto y que el catálogo no se vuelve a contar.

## 3. Preflight y evidencia de transporte

- [x] 3.1 Implementar el resultado independiente de preflight para TSV y MP3, con tipo de recurso, URL, locale, `audio_id` cuando aplique, estado y error exacto; verificarlo con mocks de éxito, acceso autorizado requerido y fallo de transporte.
- [x] 3.2 Separar el preflight real de la suite local y registrar explícitamente “no confirmado” cuando falle; verificar que una prueba con transporte fallido no declara certificada la importación real.
- [x] 3.3 Permitir importación basada en fixtures ante fallo de transporte y preservar el bloqueo concreto en la evidencia; verificar el escenario con red bloqueada y fixtures válidos.

## 4. Integración editorial y fallback

- [x] 4.1 Conectar la matriz editorial al manifiesto local validado sin mezclar `texto_es_original`, `texto_es_tts_v4` ni texto visible de UI; verificar columnas independientes y rechazo de eventos o IDs inexistentes.
- [x] 4.2 Mantener texto equivalente, navegación y modo invitado cuando el audio falte, sea inválido o no esté confirmado; verificar el fallback con teclado/toque/clic y sin reintentos agresivos.
- [x] 4.3 Verificar que el importador no se ejecuta en runtime, no descarga MP3, no usa TTS/STT y no modifica Pages, DNS, Cloudflare, workflows, base path, API común ni infraestructura; verificarlo mediante pruebas/inspección de red local.

## 5. QA y entrega OpenSpec

- [x] 5.1 Añadir pruebas locales pertinentes para reproducibilidad, esquema, validación, preflight, fallos de transporte, ausencia de duplicados y fallback; verificar resultados reales con los comandos declarados por el repositorio.
- [x] 5.2 Ejecutar validación nativa de OpenSpec y revisar que todas las Requirements de las dos delta specs tienen al menos un escenario; verificar `openspec validate` sin errores.
- [x] 5.3 Registrar comandos, códigos de salida, casos aprobados, rechazados, bloqueados y omitidos, actualizar `docs/TRACEABILITY.md` solo dentro del alcance autorizado y preparar un PR único trazable a Request #75; verificar que no se declara despliegue ni importación real no realizada.
