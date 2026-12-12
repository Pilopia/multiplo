# Proposal

## Why

El reproductor ya resuelve clips locales y conserva el texto, pero no tiene un contrato de cache offline versionada, acotada por peso/cuota y recuperable. Además, la cobertura editorial real puede confundirse con el inventario aprobado: hace falta cruzar eventos alcanzables y los tres manifiestos sin certificar faltantes ni recontar los 1.923 MP3.

Este incremento corresponde al Request #79, fragmento de audio posterior a la integración de #78 y dentro de A04. Permite jugar sin red cuando el recurso está cacheado y deja evidencia reproducible de cobertura y pendientes sin producir audio ni abrir conexiones externas.

## What Changes

- Añadir un contrato de cache offline de audio por versión, locale e `audio_id`, con política acotada (demanda/precache limitado), control de bytes y cuota, invalidación selectiva y recuperación sin bloquear el juego.
- Hacer que el reproductor consulte primero el recurso local cacheado durante una sesión offline; cuando no exista, conservar texto, navegación y diagnóstico sin TTS, red externa ni reintentos agresivos.
- Añadir una matriz determinista que cruce los eventos reales de familias, fases, retos, logros y vestuario con los manifiestos `es-419`, `pt-BR` y `en-US`, distinguiendo eventos sin clip, extras, faltantes y discrepancias por ID/locale/evento.
- Mantener separadas la cobertura de eventos y el inventario aprobado de 1.923 MP3; la matriz no certificará cobertura incompleta ni volverá a contar el lote.
- Reutilizar exclusivamente los manifiestos y fixtures locales de #76–78 para QA; conservar las referencias canónicas del TSV y de la carpeta MP3 sin descargarlas en pruebas.
- Registrar dependencia FIFO inmediata en #78, sustituyendo solo el fragmento correspondiente de #60; no ejecutar #60 completo, no reabrir #53 ni sus predecesores y no anticipar incrementos posteriores.
- Mantener invitado gratuito, texto equivalente, tres locales, accesibilidad, red externa bloqueada y la infraestructura sin cambios.

## Capabilities

### New Capabilities

- `offline-audio-cache`: cache local offline versionada, acotada, observable y recuperable para clips de narración.
- `audio-coverage-matrix`: cruce auditable de eventos reales contra manifiestos por locale, sin certificar faltantes.

### Modified Capabilities

- `narration-audio-player`: resolver primero clips cacheados en offline y conservar el fallback textual y los diagnósticos existentes.
- `editorial-voice-mapping`: extender el mapeo a la matriz real de eventos y distinguir cobertura, extras, faltantes y eventos sin clip para los tres locales.

## Impact

- Afecta el reproductor de narración, el resolver/manifiesto editorial local y nuevas utilidades de cache y cruce de cobertura; no requiere backend, API, base de datos ni cambio de build/publicación.
- Usa datos sintéticos y manifiestos locales de #76–78; la comprobación de MP3 concretos permanece limitada a esos Changes.
- Requiere pruebas unitarias y E2E locales con red bloqueada para offline, cuota, invalidación, recuperación, cambio de locale, fallback textual y matriz de cobertura. No despliega ni usa datos infantiles reales.
