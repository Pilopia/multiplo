# Tasks

## 1. Censo y contrato base

- [x] 1.1 Identificar la base i18n, resolvers y consumidores presentes tras #53, y registrar reuse/modify/retain con evidencia de búsqueda local; verificar que no se crea una segunda infraestructura.
- [x] 1.2 Definir el modelo tipado de entrada para clave estable, locale, texto, contexto, parámetros, interpolación, plurales y `audio_id` opcional; verificarlo con fixtures sintéticos de los tres locales autorizados y el alias heredado `es → es-419`.
- [x] 1.3 Declarar la política de locales autorizados, alias heredados, asignados, completos y habilitados; verificar que `es` conserva `language: es`, `<html lang="es">`, `manifest.webmanifest` y `audioFallback`, que un locale con fixture incompleto no se ofrece y que el idioma actual sigue resolviendo mensajes.

## 2. Validación determinista

- [x] 2.1 Implementar la validación de formato de claves (`segmento(.segmento)*`, segmentos `[a-z][a-z0-9]*`), duplicados y marcadores `{nombre}`, con diagnóstico que incluya clave, locale, regla y origen; verificar casos válidos y negativos del spec, incluido el rechazo de cualquier sintaxis fuera de esas gramáticas.
- [x] 2.2 Validar compatibilidad entre parámetros declarados, marcadores y plurales con la sintaxis cerrada `{plural:nombre|categoria=texto;...;other=texto}`, categorías únicas permitidas y exactamente una rama `other`; verificar que cada incompatibilidad falla sin modificar catálogos de entrada.
- [x] 2.3 Mantener separados los fixtures de contrato y cualquier acceso editorial TSV del acceso a audio; verificar que ninguna validación genera, transcribe, descarga o transporta MP3.

## 3. Inventario de vistas reales

- [x] 3.1 Inventariar las cadenas existentes de aventura, adultos, PWA, accesibilidad, errores y offline con clave, contexto y parámetros; verificar cobertura contra las vistas presentes tras #53.
- [x] 3.2 Registrar explícitamente las superficies futuras excluidas y el enlace exacto `https://pilopia.com/familias/`; verificar que el inventario no exige pantallas posteriores ni crea selector de idioma.
- [x] 3.3 Asociar `audio_id` solo cuando exista una intención de audio conocida y conservar texto equivalente; verificar el fallback textual sin comprobación de transporte MP3.

## 4. Compatibilidad y QA local

- [x] 4.1 Integrar la resolución i18n sin alterar el flujo invitado, las claves de progreso local ni la identidad adulta vigente; verificar una regresión sintética de carga y guardado de progreso.
- [x] 4.2 Ejecutar validaciones con mocks, datos sintéticos y red externa bloqueada; verificar que no hay llamadas públicas ni tratamiento de datos infantiles reales.
- [x] 4.3 Ejecutar los comandos locales pertinentes declarados en `package.json`, registrar comandos y resultados reales, y añadir las pruebas del contrato al conjunto apropiado; verificar fallos para claves, locales y parámetros inválidos.

## 5. Cierre del Change

- [x] 5.1 Revisar que solo se tocaron contrato, inventario, fixtures, pruebas y documentación afectada; verificar ausencia de cambios en Pages, DNS, workflows, base path, API, otros repositorios, mini me y despliegue.
- [x] 5.2 Preparar la evidencia del Request #58 y el único PR del Change, incluyendo la secuencia `#53 → #58 → #59 → #62 → #67 → #68` y locales no habilitados; verificar el estado OpenSpec antes de solicitar Verify.
