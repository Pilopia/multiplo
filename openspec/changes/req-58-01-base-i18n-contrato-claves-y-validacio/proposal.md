# Proposal

## Why

El Request #58 necesita una base i18n común antes de entregar los incrementos
editoriales posteriores (#59, #62, #67 y #68), pero el repositorio ya contiene
vistas, accesibilidad, PWA, errores, offline y audio con contratos parciales.
Este Change fija una infraestructura tipada y validable, inventaría únicamente
las cadenas de vistas reales y permite evolucionar los diccionarios de forma
incremental sin romper el juego invitado ni habilitar locales incompletos.

## What Changes

- Crear un contrato i18n tipado para `es-419`, `pt-BR` y `en-US`, con `es` como
  alias heredado explícito de `es-419`, claves estables, contexto, parámetros,
  interpolación, plurales y `audio_id` opcional. El alias conserva la resolución
  actual, pero no habilita un cuarto locale.
- Definir reglas de nombres, placeholders, parámetros, duplicados, locales
  autorizados y estado de habilitación; la validación debe identificar clave,
  locale y origen del error.
- Extender la base i18n existente si la línea base ya la contiene, sin duplicar
  infraestructura, y conservar el idioma operativo actual mientras se completan
  los catálogos.
- Inventariar las cadenas de las vistas reales de aventura, adultos, PWA,
  accesibilidad, errores y offline, incluyendo clave, contexto y parámetros.
- Mantener el juego invitado, el progreso local, el flujo actual y el enlace de
  familias; no traducir masivamente, crear selector de idioma ni exigir
  pantallas futuras.
- Validar localmente con mocks, fixtures de contrato y datos sintéticos; no
  obtener ni producir audio, no usar TTS/STT, no realizar llamadas externas y
  mantener texto equivalente si falta un audio.
- Respetar la dependencia FIFO `#53 → #58 → #59 → #62 → #67 → #68`, sin reabrir
  #53 ni #11, sin declarar listos locales incompletos y sin cambiar
  infraestructura, publicación, API, workflows, base path o despliegue.

## Capabilities

### New Capabilities

- `internationalization-contract`: contrato tipado, inventario de cadenas de las
  vistas reales, fixtures de locales y validación determinista para la base i18n
  incremental, incluyendo referencias opcionales a audio y compatibilidad con
  PWA, accesibilidad, errores, offline y acceso adulto.

### Modified Capabilities

<!-- No existing requirement changes: the new contract inventories and prepares
     current consumers without changing their behavior in this increment. -->

## Impact

- Afecta la capa de recursos/configuración i18n, sus tipos, validador,
  inventario y fixtures, además de las pruebas locales y documentación de
  contrato estrictamente necesaria.
- Los consumidores de vistas existentes podrán resolver claves estables, pero
  no se exige migrar masivamente todos los textos ni completar los tres
  diccionarios en este Change.
- No cambia endpoints, almacenamiento de progreso, identidad, audio preparado,
  Pages, DNS, proxy, workflows, API común, otros repositorios ni mini me.
- La evidencia debe incluir comandos locales y resultados de validación, con red
  externa bloqueada; la entrega posterior requiere un único PR del issue #58.
