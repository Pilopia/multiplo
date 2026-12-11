# Design

## Context

El cambio añade un contrato transversal sobre una aplicación HTML/CSS/JS/PWA
existente. Véase `proposal.md` para la motivación y
`specs/internationalization-contract/spec.md` para el comportamiento observable.
La solución debe convivir con el idioma actual, el juego invitado, el progreso
local y los catálogos de audio existentes, sin crear backend ni alterar la
publicación.

## Goals / Non-Goals

**Goals:**

- Definir una única forma tipada de describir entradas, parámetros, plurales,
  contexto y audio opcional.
- Validar determinísticamente catálogos y fixtures con diagnósticos útiles.
- Mantener un inventario trazable de cadenas de vistas presentes y una política
  explícita de locales habilitados.
- Reutilizar cualquier base i18n existente y conservar fallback textual y
  comportamiento actual.

**Non-Goals:**

- Traducir masivamente, añadir selector de idioma o completar diccionarios de
  issues posteriores.
- Descargar, sintetizar, transcribir o transportar MP3/TSV editorial.
- Cambiar identidad, progreso, API, infraestructura, Pages, base path o runtime.

## Decisions

1. **Contrato declarativo y estable.** Las entradas se representarán como datos
   validables, con locale y metadatos separados del consumidor. Esto permite que
   futuras entregas agreguen textos sin duplicar la infraestructura. Se descarta
   inferir parámetros desde texto libre porque oculta incompatibilidades.
2. **Validador local con errores estructurados.** La validación recibirá catálogos
   y fixtures como entradas explícitas y reportará clave, locale, origen y regla
   incumplida. Se descarta una comprobación visual o una llamada remota porque
   no sería reproducible ni compatible con QA sin red.
3. **Locales autorizados con habilitación independiente.** La lista de locales y
   el estado completo/habilitado serán distintos: un fixture puede probar el
   contrato sin hacer disponible un idioma incompleto. `es` se modelará como
   alias heredado de `es-419` para conservar los consumidores actuales
   (`language`, `lang`, manifiesto y `audioFallback`), sin añadirlo a la lista de
   locales habilitables. Se descarta seleccionar automáticamente el locale más
   cercano, pues podría habilitar contenido no aprobado.
4. **Gramática única y cerrada.** El validador y los fixtures compartirán estas
   reglas: claves `segmento(.segmento)*` con segmentos `[a-z][a-z0-9]*`,
   marcadores simples `{nombre}` con el mismo nombre permitido, y plurales
   `{plural:nombre|categoria=texto;...;other=texto}` con categorías únicas del
   conjunto `zero|one|two|few|many|other`, exactamente una rama `other`, texto
   sin llaves ni punto y coma y parámetro numérico declarado. El validador
   rechazará cualquier otra forma antes de comprobar compatibilidad de
   parámetros. Se descarta aceptar una sintaxis parcial o inferida desde texto.
5. **Inventario por vistas reales y fallback textual.** El inventario cubrirá
   las superficies presentes y documentará contexto/parámetros; `audio_id` solo
   enlaza una intención existente. Se descarta incluir pantallas futuras o hacer
   del audio una dependencia de renderizado.
6. **Compatibilidad primero.** La resolución conservará el idioma actual y las
   claves/progreso existentes; cualquier migración de consumidor será acotada a
   referencias del inventario. No se añade dependencia pesada ni un servicio
   externo.

## Risks / Trade-offs

- [Catálogo parcialmente traducido] → Mantener estado de habilitación separado y
  fixtures de contrato; probar que los locales incompletos no se ofrecen.
- [Divergencia entre inventario y vistas] → Validar claves contra el inventario
  y revisar solo las vistas presentes después de #53 en las tareas del Change.
- [Audio ausente o incorrecto] → `audio_id` es opcional, registrar diagnóstico
  de acceso cuando corresponda y conservar siempre texto equivalente; los MP3
  quedan fuera de este Change.
- [Regresión del juego invitado] → Añadir pruebas de compatibilidad que carguen
  progreso sintético antes y después de inicializar i18n, sin llamadas externas.

## Migration Plan

Durante Apply se identificará primero la base i18n existente, se incorporará el
contrato sin duplicarla, se añadirán fixtures/inventario y se conectarán solo las
referencias necesarias para demostrar compatibilidad. La validación y las
pruebas se ejecutarán localmente con red bloqueada. Si falla, el rollback consiste
en retirar las referencias nuevas y conservar el resolver/idioma y progreso
anteriores; no hay migración de datos persistentes ni despliegue en este Change.
