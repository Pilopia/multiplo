# Matriz editorial de voz

La matriz ejecutable está en `js/editorial-contract.js` y se valida sin red. Cada fila relaciona únicamente una vista/evento existente con una clave `es-419`, `pt-BR` o `en-US`; `audio_id: null` significa explícitamente que no corresponde audio aprobado. El `audio_id` opcional no descarga, produce ni sintetiza archivos.

El insumo editorial conserva tres campos independientes por idioma: `id`, `texto_es_original`, `texto_es_tts_v4`; `id`, `pt_BR`, `texto_pt_BR_tts_v4`; y para #68, `id`, `en_US`, `texto_en_US_tts_v4`. El texto visible continúa siendo el catálogo de UI. Un fallo de acceso al TSV se registra con URL, locale/ID y error exacto; no bloquea la validación de cadenas independientes.
