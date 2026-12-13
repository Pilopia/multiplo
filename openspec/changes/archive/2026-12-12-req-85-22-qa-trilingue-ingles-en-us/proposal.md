# Proposal

## Why

El recorrido inglés `en-US` necesita un dictamen QA independiente que demuestre que la matriz real funciona sin mezclar cadenas, claves, parámetros o audio de `es-419`/`pt-BR`. Después de la integración del Request #84, este incremento cierra exclusivamente el fragmento autorizado de #61 con evidencia local reproducible, sin reimportar recursos ni convertir la QA en una nueva auditoría del inventario aprobado.

## What Changes

- Crear una ejecución QA exclusiva para `en-US`, posterior a la integración del PR de #84 y limitada al fragmento autorizado de #61.
- Aplicar únicamente a `en-US` el protocolo de #83 sobre la misma matriz real de vistas, eventos, fases, familias, perfiles, gestos, offline, mute, autoplay, claves, parámetros, matemática, lenguaje infantil, `lang`, accesibilidad, ID/locale/hash/decodificación, responsive y teclado/toque/lector.
- Verificar que el recorrido inglés no contiene cadenas mezcladas, claves ausentes ni audio de otro locale, y que los fallos de clip o red conservan texto accesible, continuidad y un registro exacto.
- Emitir un dictamen inglés independiente `APTO` o `NO APTO`, basado solo en comandos, resultados, fixtures, viewports y bloqueos locales reales.
- Reutilizar fixtures, manifiestos y recursos locales de #84; no recontar, descargar, producir, sintetizar, transcribir ni sustituir audios, ni reabrir la aprobación del lote.
- Mantener el juego invitado, la marca Múltiplo, Fola solo como identificador técnico legado, la PWA autónoma, los datos sintéticos y la red externa bloqueada.

## Capabilities

### New Capabilities

<!-- No se introduce una capacidad de producto nueva; es un incremento QA especializado. -->

### Modified Capabilities

- `qa-accessibility-experience-regressions`: añadir la dependencia FIFO, el alcance exclusivo `en-US`, los escenarios de aislamiento lingüístico, degradación accesible y dictamen independiente del Request #85.

## Impact

- Artefactos de QA local, fixtures/mocks y pruebas unitarias/E2E pertinentes; las comprobaciones de navegador deberán ejecutarse con Chromium local y viewports de 360 px, tablet y escritorio.
- Contratos OpenSpec y trazabilidad de los Requests #83/#84/#85; no se modifica la API común, Pages, DNS, Cloudflare, base path, workflows, infraestructura, otros repositorios ni mini me.
- No se requieren datos infantiles reales, llamadas públicas, despliegue, nuevas dependencias de runtime, reimportación de TSV/MP3 ni cambios en el inventario aprobado.
