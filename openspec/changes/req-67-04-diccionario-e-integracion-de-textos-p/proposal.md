# Proposal

## Why

El Change #62 dejó la matriz editorial real completa y verificable para `es-419`, pero el catálogo asignado a portugués brasileño aún no está integrado en las mismas vistas, plantillas, plurales, accesibilidad y mapeos de eventos. Este delta completa únicamente `pt-BR` después de #62 para que pueda activarse solo con cobertura comprobada, sin inventar pantallas, audios ni incrementos posteriores.

## What Changes

- Extender el inventario real de #62 con las entradas `pt-BR` para todas las vistas y plantillas alcanzables, incluyendo mensajes parametrizados, plurales, accesibilidad, estados de error y fallback.
- Crear el glosario portugués brasileño con lenguaje infantil natural, incluyendo `tabuada` y `vezes`, conservando la semántica `a × b = a grupos de b`, la marca Múltiplo y Fola únicamente como identificador técnico legado.
- Integrar la matriz real de eventos existente con `id`, `pt_BR` y `texto_pt_BR_tts_v4` del TSV canónico, manteniendo separadas la cadena visible, el texto editorial y el guion TTS, y usando `audio_id` solo cuando ya exista una referencia aprobada.
- Activar `pt-BR` únicamente cuando todas las claves asignadas pasen validación; mantener locales incompletos como fixtures de contrato y no habilitar `en-US` ni fases posteriores antes de #68.
- Conservar el juego invitado, el progreso y los perfiles aislados al cambiar entre ES y PT, junto con el enlace exacto de familias, la selección adulta explícita y los estados 401/403/423/429/red sin reintentos agresivos.
- Verificar el recorrido real en navegador local a 360 px, tablet y escritorio, incluyendo foco, nombres accesibles, textos largos, ausencia de recortes/overflow y continuidad de la interacción.
- Mantener el límite editorial: no importar, producir, sintetizar, transcribir ni usar MP3/TTS/STT en runtime; ante audio faltante permanece el texto equivalente y el juego funcional.
- Mantener QA local con mocks, fixtures sintéticos y red externa bloqueada; no modificar infraestructura, Pages, DNS, workflows, base path, API común, otros repositorios, mini me ni desplegar.

## Capabilities

### New Capabilities

- `portuguese-editorial-completeness`: cobertura completa y habilitación controlada de `pt-BR` para el inventario real de #62, con glosario, variables, plurales, accesibilidad, identidad, errores, responsive y conservación del progreso.
- `portuguese-editorial-voice-mapping`: glosario y matriz de eventos existentes para `pt-BR`, con consumo independiente de las columnas del TSV y referencias opcionales a audio sin importar ni generar binarios.

### Modified Capabilities

<!-- El contrato i18n, el selector y los checkpoints ya exponen el comportamiento genérico necesario; este Change añade la cobertura editorial portuguesa sin cambiar sus requisitos canónicos. -->

## Impact

- Afecta los catálogos y fixtures editoriales de i18n, el inventario real de #62, el glosario y la matriz de eventos/audio para `pt-BR`, además de las pruebas unitarias y E2E locales correspondientes.
- Reutiliza el resolvedor/selector de #59, los consumidores y fallback textual de #62 y el almacenamiento de preferencia existente; no crea una segunda fuente de traducción ni modifica el contrato de audio.
- El TSV de Drive se trata como fuente editorial independiente y, cuando no esté disponible, se registra URL/ID/locale/error exacto mientras continúan las validaciones no dependientes.
- No introduce backend, API, infraestructura, despliegue, tratamiento de datos infantiles reales ni transporte o auditoría de MP3; #75–78 conserva la comprobación de MP3 concretos.
