# Proposal

## Why

El recorrido portugués brasileño necesita un dictamen QA independiente que demuestre que `pt-BR` funciona sin mezclar contenido, audio o claves de `es-419`/`en-US`. Ahora que el predecesor #83 define la matriz y el protocolo trilingüe, este issue permite validar exclusivamente el locale portugués con evidencia local reproducible, sin reimportar recursos ni convertir el QA en una nueva auditoría del inventario aprobado.

## What Changes

- Crear una ejecución QA exclusiva para `pt-BR`, posterior a la integración del PR de #83 y limitada al fragmento autorizado de #61.
- Recorrer la matriz real de vistas, eventos, fases, familias, perfiles, gestos, offline, mute, autoplay, claves, parámetros, matemática, lenguaje infantil, `lang`, accesibilidad, responsive y teclado/toque/lector.
- Verificar que un recorrido `pt-BR` no mezcle cadenas, claves ausentes ni audio de otro locale, y que los fallos de clip/red conserven texto accesible y registren exactamente URL, ID, locale y error.
- Emitir un dictamen portugués independiente `APTO` o `NO APTO`, sustentado en comandos, resultados y bloqueos locales reales.
- Reutilizar fixtures, manifiestos y recursos locales de #83; no recontar, descargar, producir, sintetizar, transcribir o sustituir audios, ni reabrir la aprobación del lote.
- Mantener el juego invitado, la marca Múltiplo, Fola solo como identificador técnico legado, la PWA autónoma y la red externa bloqueada durante las pruebas.

## Capabilities

### New Capabilities

<!-- No new product capability is introduced; this is a specialized QA increment. -->

### Modified Capabilities

- `qa-accessibility-experience-regressions`: añadir el alcance, la secuencia FIFO, los escenarios de aislamiento lingüístico y el dictamen independiente de QA para `pt-BR` del Request #84.

## Impact

- Artefactos de QA local, fixtures/mocks y pruebas unitarias/E2E pertinentes del repositorio; las comprobaciones de navegador deberán ejecutarse con Chromium local y viewport 360 px, tablet y escritorio.
- Contratos OpenSpec y trazabilidad del QA de #83/#84; no se modifica la API común, Pages, DNS, Cloudflare, base path, workflows, infraestructura, otros repositorios ni mini me.
- No se requieren datos infantiles reales, llamadas públicas, despliegue, nuevas dependencias de runtime, reimportación de TSV/MP3 ni cambios en el inventario aprobado.
