# Proposal

## Why

El contrato i18n de #58 y la integración de continuidad de #59 dejan preparada la resolución incremental, pero las vistas reales alcanzables todavía necesitan una cobertura editorial completa y verificable en español latinoamericano (`es-419`). Este Change cierra ese delta antes de los incrementos posteriores: hace explícita la terminología, preserva la semántica matemática y documenta la integración de voz sin convertir el TSV editorial en una dependencia de runtime ni producir audio.

## What Changes

- Inventariar las vistas y plantillas reales alcanzables de bienvenida, continuidad, fases, ayudas, retos, recompensas, vestuario, adultos, ajustes, autenticación, PWA/offline y accesibilidad, asignando cada texto visible a una clave `es-419`.
- Completar y validar el catálogo español latinoamericano de las vistas inventariadas, incluidos mensajes parametrizados, plurales, errores y estados de fallback, conservando variables, marca Múltiplo, la orientación matemática `a×b = a grupos de b` y el acceso invitado.
- Documentar un glosario editorial y una matriz vista/evento → clave → `audio_id` solo para eventos existentes; conservar `Fola` como identificador técnico legado y no inventar eventos ni IDs.
- Documentar el consumo independiente del TSV canónico, usando por separado `id`, `texto_es_original` y `texto_es_tts_v4`; el texto visible seguirá siendo la clave/cadena de UI y no se importará ni producirá audio.
- Activar `es-419` únicamente cuando la cobertura del inventario sea completa; mantener locales incompletos como fixtures de contrato sin declararlos operativos y respetar la secuencia FIFO `#53 → #58 → #59 → #62 → #67 → #68`.
- Añadir validaciones locales con mocks, fixtures sintéticos, red externa bloqueada y comprobaciones de responsive/accesibilidad para 360 px, tablet y escritorio, sin desplegar ni modificar infraestructura, API común, Pages, workflows, otros repositorios o mini me.

## Capabilities

### New Capabilities

- `spanish-editorial-completeness`: cobertura completa y habilitación controlada del catálogo `es-419` para las vistas reales inventariadas, con glosario, variables, plurales, identidad, fallback y validación responsive/accesible.
- `editorial-voice-mapping`: documentación de la matriz de eventos y claves de UI con `audio_id` aprobado cuando exista, y reglas de consumo independiente del TSV editorial sin importar o generar audio.

### Modified Capabilities

<!-- Las capacidades canónicas i18n, voz y responsive se consumen y conservan; este Change añade contratos editoriales explícitos en las capacidades nuevas anteriores sin reemplazar sus requisitos ni sus escenarios existentes. -->

## Impact

- Afecta los catálogos y utilidades de i18n, los textos de las vistas reales, validadores y fixtures de contrato, además de documentación editorial versionada y pruebas unitarias/E2E locales.
- Integra con el resolvedor/selector y el fallback textual existentes, el enrutamiento de eventos Fola existente y la base responsive/PWA existente; no crea una segunda fuente de resolución, un backend, un servicio editorial ni una ruta de audio.
- El TSV y las carpetas externas permanecen referencias editoriales independientes: si el acceso autorizado falla, la evidencia debe conservar URL y error exacto, sin bloquear cadenas que no dependan del TSV.
