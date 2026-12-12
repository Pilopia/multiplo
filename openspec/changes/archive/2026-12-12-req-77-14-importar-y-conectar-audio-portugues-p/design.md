# Design

## Context

El importador existente (`js/editorial-manifest-importer.js`) ya normaliza entradas por `locale/audio_id`, valida bytes y metadatos, ordena el manifiesto y conserva diagnósticos. El reproductor (`js/narration-audio-player.js`) ya acepta resolver inyectable, mantiene una generación activa y cancela solicitudes obsoletas. #76 aporta el contrato y fixtures de audio español; este Change agrega el lote portugués sobre esas fronteras. Véase `proposal.md` para la motivación y los delta specs para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Hacer que `pt-BR` use la misma cadena local de manifiesto, validación y resolución que `es-419`, con 641 recursos aprobados como alcance explícito.
- Mantener identidad por `locale + audio_id`, manifiestos deterministas, originales inmutables y diagnósticos por recurso.
- Garantizar que el cambio de locale cancela audio activo y que un fallo portugués deja texto, controles, navegación y modo invitado operativos.
- Cubrir el importador, el mapeo editorial y el reproductor con pruebas unitarias y navegador local bajo red bloqueada.

**Non-Goals:**

- Descargar o auditar nuevamente los 1.923 MP3, obtener el TSV o Drive durante QA, producir/sintetizar/transcribir audio, o usar TTS/STT en runtime.
- Cambiar la integración `es-419`, la selección de idioma, la API común, Pages, DNS, workflows, base path, infraestructura o cualquier otro repositorio.
- Ejecutar el issue #60 completo, reabrir #53 o #76, implementar incrementos posteriores, tratar datos infantiles reales o desplegar.

## Decisions

1. **Reutilizar el importador y el esquema de manifiesto existentes.** Se amplía la selección de locale y las fixtures/filas esperadas a `pt-BR`; no se crea un segundo importador. Esto preserva orden, hash, duración, provenance, estados e idempotencia ya probados. Se descarta una ruta paralela porque duplicaría reglas y permitiría divergencias entre español y portugués.

2. **Identidad compuesta y resolución local estricta.** La matriz y el reproductor consultan `locale:audio_id` en el manifiesto local. Un ID compartido entre idiomas produce dos entradas independientes; la ausencia de `pt-BR` devuelve error controlado y texto portugués, sin probar otro locale. Se descarta fallback de idioma porque ocultaría faltantes y podría reproducir texto/voz incorrectos.

3. **Cancelación por generación del reproductor.** El cambio de locale se trata como una nueva solicitud: se pausa/cancela el audio activo, se invalida su callback tardío y solo se permite continuar al recurso de la solicitud vigente. Se reutiliza la generación existente en vez de introducir una cola o reproducción concurrente.

4. **Evidencia local separada de transporte real.** Las pruebas usarán fixtures sintéticos de MP3/TSV y mocks con interceptación de red. Los diagnósticos conservarán URL, ID, locale y error, pero la evidencia de fixture no certificará acceso o importación real. No se añadirá credencial ni llamada remota.

5. **Retiro limitado y seguro.** Si #76 dejó una condición que excluye explícitamente `pt-BR`, se reemplazará solo esa rama por la resolución general autorizada y se conservarán las rutas `es-419`; cualquier helper, fixture o test de #76 que ya no sea alcanzable se retirará únicamente tras demostrar sus consumidores y repetir las pruebas relevantes.

## Risks / Trade-offs

- **[Riesgo]** El lote real puede no estar disponible en el entorno de QA. → Usar fixtures verificables, marcar transporte no confirmado y no afirmar que los 641 archivos reales fueron escuchados.
- **[Riesgo]** Una clave compartida puede asociarse accidentalmente al manifiesto español. → Validar siempre la clave compuesta por locale e ID y probar explícitamente el caso compartido.
- **[Riesgo]** Un callback tardío puede reactivar audio español. → Invalidar la generación anterior antes de resolver/reproducir `pt-BR` y probar cambio de locale en navegador local.
- **[Riesgo]** Cambios editoriales podrían alterar textos existentes. → Comparar la matriz `es-419` antes/después y exigir pruebas de regresión del contrato español.

## Migration Plan

No hay migración de datos ni despliegue. En Apply se actualizarán recursos locales, fixtures y pruebas dentro del Change; se conservarán los originales importados y el manifiesto anterior. El rollback consiste en retirar los nuevos archivos/entradas `pt-BR` y volver a ejecutar las pruebas de #76, sin tocar infraestructura ni datos persistentes externos.

## Open Questions

Ninguna que cambie el contrato: las URLs editoriales y el inventario son insumos aprobados del issue, mientras que QA permanece deliberadamente local y sintético.
