# Proposal

## Why

El recorrido de aventura ya emite eventos y los contratos editoriales de #53 junto con el TSV canónico definen locuciones reutilizables, pero todavía falta una asociación auditable entre cada evento real, su clave, locale, texto equivalente y `audio_id`. Este incremento cierra esa frontera editorial antes de transportar MP3, sin cambiar textos, generar clips ni hacer depender el juego de audio.

## What Changes

- Inventariar los eventos de aventura existentes de saludo, regreso, fases, plantillas de #52, pistas, acierto, error, estrategia, reto, omisión y cierre, respetando la salida integrada de #70.
- Entregar una matriz versionada con evento, plantilla, locale, ID canónico, texto, contexto y estado, usando los contratos reales de #53 y separando el texto visible de las columnas editoriales del TSV.
- Resolver asociaciones únicamente contra IDs y locales existentes; registrar discrepancias concretas con evento, ID, locale, texto y error, sin inventar IDs, audio, textos ni sustituciones de idioma.
- Mantener el texto equivalente, navegación y modo invitado funcionales cuando falte una asociación o el audio no esté disponible; no producir, importar, descargar, reproducir ni transportar MP3 en este Change.
- Dejar un contrato de extensión para eventos futuros de logros y recompensas sin implementarlos; #74 conserva esa responsabilidad.
- Validar localmente con mocks, fixtures sintéticos y red externa bloqueada; el acceso autorizado al TSV se tratará como fuente editorial independiente y cualquier fallo conservará URL, ID, locale y error exactos.
- Mantener la sustitución limitada al fragmento correspondiente de #54, sin ejecutar el issue original completo, reabrir #53 o preimplementar #74/#75–78.

## Capabilities

### New Capabilities

<!-- El contrato editorial existente ya posee la capacidad y el nombre canónico; no se crea un duplicado. -->

### Modified Capabilities

- `editorial-voice-mapping`: añadir la matriz de eventos de aventura, resolución verificable de IDs/textos por locale, registro de discrepancias y contrato de extensión futura, preservando los requisitos existentes de fallback, TSV y límites de MP3.

## Impact

- Afecta el inventario/matriz editorial versionada, los contratos y fixtures de mapeo de voz, los validadores y sus pruebas locales; durante Apply se auditarán los consumidores existentes de eventos sin crear una segunda ruta de narración.
- Reutiliza la resolución i18n y el routing de voz existentes de #53/#70, con `audio_id` opcional y texto equivalente siempre disponible.
- La fuente TSV indicada por el Request queda fuera de las pruebas locales: si el acceso editorial autorizado falla se registra el error exacto y se continúa con fixtures sintéticos independientes.
- No modifica infraestructura, Pages, DNS, Cloudflare, workflows, base path, API común, otros repositorios o mini me; no despliega ni trata datos infantiles reales.
