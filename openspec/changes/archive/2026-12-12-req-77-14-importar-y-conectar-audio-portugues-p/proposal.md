# Proposal

## Why

El issue #77 completa, después de #76, el fragmento portugués brasileño de la integración local de audio aprobada para Múltiplo. Hoy existen contratos para importar y resolver audio editorial, pero falta declarar el lote `pt-BR` de 641 MP3, su correspondencia reproducible con el TSV y su conexión al reproductor sin alterar `es-419` ni degradar el juego cuando un recurso no esté disponible.

## What Changes

- Importar y validar localmente los 641 recursos `pt-BR` aprobados contra el TSV canónico, comprobando individualmente ID, texto, contexto, decodificación, SHA-256, duración, formato y ruta.
- Extender el manifiesto reproducible para `pt-BR`, conservando originales, idempotencia y diagnósticos individuales de discrepancias con URL, ID, locale y error exacto.
- Conectar la resolución local `audio_id + pt-BR` al reproductor existente, manteniendo sin cambios la integración `es-419`.
- Cancelar una narración activa al cambiar de español a portugués y reproducir únicamente el recurso portugués correspondiente al ID compartido.
- Mantener el texto portugués, la navegación y el modo invitado cuando el MP3 esté ausente, corrupto o no reproducible; no usar fallback de idioma, TTS/STT ni reintentos agresivos.
- Mantener reimportaciones reproducibles, recursos originales y QA local con fixtures, mocks y red externa bloqueada.
- Limitar el Change al fragmento autorizado de #60, con #76 como predecesor integrado; no ejecutar #60 completo ni incrementos posteriores, y no modificar infraestructura, publicación, API, otros repositorios o mini me.

## Capabilities

### New Capabilities

Ninguna. El comportamiento pertenece a capacidades existentes y debe conservar sus rutas canónicas.

### Modified Capabilities

- `editorial-manifest-importer`: añadir el lote `pt-BR` de 641 recursos y sus validaciones reproducibles, sin recontar el inventario ni sobrescribir originales.
- `portuguese-editorial-voice-mapping`: conectar las filas y referencias `pt-BR` aprobadas al manifiesto y registrar discrepancias concretas sin inventar asociaciones.
- `narration-audio-player`: resolver `pt-BR` localmente y cancelar/reemplazar la narración activa al cambiar locale, sin fallback de idioma.

## Impact

- Afecta el importador/manifiesto editorial local, la tabla de mapeo portuguesa y la resolución local del reproductor de narración, además de sus pruebas unitarias y E2E locales.
- Consume únicamente recursos locales aprobados o fixtures sintéticos; no añade APIs, servicios, dependencias de runtime ni llamadas externas.
- Requiere evidencia reproducible del importador, integridad de MP3 concretos, cambio de locale y degradación textual; no requiere despliegue ni cambios de Pages, DNS, workflows o API.
