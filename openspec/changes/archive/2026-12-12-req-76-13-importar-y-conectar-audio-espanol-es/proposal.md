# Proposal

## Why

Request #75 dejó disponible el importador y el contrato de manifiesto, pero el lote aprobado de español latinoamericano todavía no está incorporado ni conectado al resolver local del reproductor. Este incremento completa exclusivamente la importación verificable de los 641 recursos `es-419` y permite que el juego solicite el `audio_id` español correcto sin ocultar faltantes, corrupción o bloqueos de transporte.

## What Changes

- Importar los recursos `es-419` accesibles mediante el importador de #75, usando el TSV editorial canónico y la carpeta MP3 aprobada como referencias de entrada.
- Validar por recurso la correspondencia de locale, `audio_id`, texto y contexto; decodificación, SHA-256, bytes, duración, formato y ruta; y emitir un manifiesto determinista y verificable.
- Registrar cada discrepancia individual con URL, `audio_id`, locale y error concreto, incluyendo faltantes, corrupción, asociaciones ambiguas y bloqueos de transporte.
- Hacer la importación repetible sin duplicar entradas ni sobrescribir los originales, sin volver a contar el inventario completo ni descargarlo como auditoría.
- Conectar el resolver local del reproductor únicamente para `es-419`, preservando el `audio_id` solicitado, el texto equivalente, el modo invitado y la navegación cuando el recurso falte o falle.
- Impedir fallback de otro idioma, generación o sustitución de archivos, TTS/STT en runtime, llamadas externas desde QA y certificación de integración completa si quedan recursos requeridos pendientes.
- Mantener fuera de alcance infraestructura, publicación, API común, otros repositorios, mini me, despliegue, #53 y sus predecesores, el issue original completo de #60 y los incrementos posteriores #77–#78.

## Capabilities

### New Capabilities

Ninguna. El comportamiento extiende capacidades editoriales existentes.

### Modified Capabilities

- `editorial-manifest-importer`: completar la importación concreta de `es-419`, su manifiesto por recurso, idempotencia y diagnóstico de discrepancias sin certificar lo no verificado.
- `editorial-voice-mapping`: consumir las entradas `es-419` válidas del manifiesto y conservar explícitamente el texto, el locale y el `audio_id` correcto, sin seleccionar otro idioma ante errores.
- `narration-audio-player`: permitir que el resolver local inyectable consulte el manifiesto importado solo para `es-419`, con fallo controlado, fallback textual y sin red ni reintentos agresivos.

## Impact

- Afecta el tooling de importación, el manifiesto local, el adaptador/mapeo editorial español y las pruebas unitarias y E2E locales del reproductor.
- Depende del PR integrado de Request #75 y sustituye exclusivamente el fragmento correspondiente de #60 dentro de la cadena FIFO; no reabre #53 ni ejecuta incrementos posteriores.
- Usa datos sintéticos y fixtures durante QA, con red externa bloqueada. El acceso editorial real al TSV o MP3, cuando esté autorizado fuera de QA, queda separado de la evidencia local y no se afirma como realizado sin resultado observable.
- No cambia contratos de infraestructura, Pages, DNS, Cloudflare, workflows, base path, API común, PWA pública ni otros repositorios; no produce audio ni añade dependencias de runtime.
