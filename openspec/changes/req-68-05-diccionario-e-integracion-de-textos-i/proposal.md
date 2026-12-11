# Proposal

## Why

El inventario editorial real de #62 ya tiene una entrega incremental para los
locales anteriores, pero el recorrido `en-US` todavía no puede declararse
completo y operativo. Este incremento completa exclusivamente el diccionario
inglés estadounidense con el glosario y las columnas inglesas reales del TSV
canónico, para que la selección EN ofrezca un recorrido coherente sin mezclar
idiomas, alterar progreso ni importar audio.

## What Changes

- Completar las entradas `en-US` de todas las claves actuales de la matriz real
  de #62: vistas, plantillas, parámetros, plurales, accesibilidad, errores,
  PWA, marca y fallback textual.
- Aplicar lenguaje infantil natural, exactitud matemática, la marca visible
  `Múltiplo`, la semántica `a × b = a grupos de b`, y los placeholders y
  plurales definidos por el contrato.
- Integrar el glosario y el mapeo evento/clave/`audio_id` usando únicamente las
  columnas inglesas existentes del TSV canónico; no inventar columnas ni
  importar, producir, sintetizar o transcribir MP3.
- Validar cobertura, duplicados, claves, placeholders, parámetros, plurales y
  contexto de vista con diagnósticos que indiquen clave, locale y vista/origen.
- Activar `en-US` solo con cobertura completa y conservar los tres locales
  disponibles, sus fixtures de contrato y el fallback de selección EN sin
  habilitar idiomas incompletos de fases posteriores.
- Conservar preferencia EN, checkpoint, progreso, sesión, identidad y modo
  invitado al recargar con navegador ES o cambiar de locale; actualizar el
  texto y `lang` sin modificar el estado educativo.
- Añadir pruebas locales sintéticas, con red externa bloqueada, y documentación
  de la trazabilidad de #68. La entrega queda después de #67 y no reabre #53,
  #11 ni exige diccionarios de incrementos posteriores.

## Capabilities

### New Capabilities

- `english-editorial-completeness`: cobertura editorial completa y verificable
  de `en-US` para el inventario real de #62, incluida su integración de textos,
  glosario y mapeo editorial.

### Modified Capabilities

- `internationalization-contract`: el contrato de locales, selección,
  disponibilidad efectiva, persistencia de preferencia/progreso y validación se
  extiende para declarar `en-US` completo y operativo en este incremento.

## Impact

- Afecta los módulos existentes de i18n, catálogos y resolución/selector de
  locale, los fixtures y validadores editoriales, y las vistas/plantillas que
  consumen mensajes traducibles.
- Afecta pruebas unitarias y de navegador del contrato i18n, selector,
  responsive, accesibilidad, persistencia de checkpoint y fallback textual.
- Usa el TSV editorial y su acceso independiente como fuente externa de
  contenido solo durante la preparación autorizada; QA y pruebas del candidato
  usan fixtures sintéticos y no hacen llamadas públicas.
- No cambia APIs, backend, infraestructura, Pages, DNS, workflows, base path,
  otros repositorios, mini me ni despliegues.
