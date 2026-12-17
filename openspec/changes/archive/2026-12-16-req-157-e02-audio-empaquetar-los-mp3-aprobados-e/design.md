# Design

## Context

El empaquetador actual construye `dist/pages` desde una allowlist y valida el
manifiesto/los 490 WAV Fola históricos. #156 deja como entrada certificada un
manifiesto editorial local por `locale` y `audio_id` para 641 MP3 por idioma.
Este Change debe conectar ambas fronteras sin duplicar la importación, sin
convertir el ZIP Fola en evidencia del catálogo editorial y sin cambiar la
publicación autónoma.

## Goals / Non-Goals

**Goals:**

- Extender la allowlist estática para incluir únicamente la estructura relativa
  de los MP3 editoriales y sus manifiestos certificados.
- Validar después de copiar al directorio de salida, contando archivos reales y
  cruzándolos con los manifiestos, con rechazo atómico y diagnósticos útiles.
- Mantener accesibles y clasificados por separado los cuatro WAV de efectos.
- Cubrir el caso positivo completo y defectos de catálogo con fixtures locales,
  además de abrir el artefacto desde un servidor estático local.

**Non-Goals:**

- No volver a importar, descargar, auditar globalmente ni modificar el catálogo
  certificado por #156.
- No cambiar el reproductor, el fallback textual, los eventos de voz, el
  formato editorial de los manifiestos ni la generación de MP3.
- No tratar los 490 WAV Fola como narración editorial ni alterar su preparación
  histórica; tampoco reemplazar los efectos WAV existentes.
- No cambiar Pages, workflows, DNS, proxy, base path, API, infraestructura,
  despliegue o pruebas contra servicios remotos.

## Decisions

1. **La fuente de verdad es el manifiesto certificado de #156.** El empaquetador
   leerá sus entradas y metadatos, y reutilizará sus rutas/identidades en lugar
   de recorrer un árbol buscando MP3 o construir un segundo catálogo. Así un
   archivo no listado no puede aumentar el conteo y un archivo listado ausente
   produce un diagnóstico estable.

2. **El artefacto se valida desde su salida real.** Después de copiar, el
   validador recorrerá `dist/pages` y resolverá cada ruta de manifiesto bajo esa
   raíz, rechazando rutas absolutas, `..`, symlinks, escapes y duplicados. Se
   elige esta comprobación sobre validar solo la fuente porque el fallo auditado
   ocurre durante el empaquetado y los filtros de la allowlist pueden omitir
   archivos.

3. **Separar directorios y contadores por tipo.** Los MP3 editoriales vivirán
   bajo la rama estática definida por el formato existente para audio editorial,
   sus manifiestos quedarán junto al catálogo y los WAV de efectos conservarán
   sus rutas actuales. El conteo de 1.923 se calcula solo sobre MP3 asociados a
   los tres locales; Fola y efectos se validan con sus propios contratos.

4. **Fallo atómico antes de declarar salida apta.** La construcción preparará la
   salida en un directorio temporal del mismo volumen, ejecutará todos los
   checks de catálogo, allowlist y referencias, y solo entonces publicará la
   salida final. Si el repositorio debe conservar el mecanismo actual de
   limpieza, al menos no se escribirá una evidencia de éxito ni se dejará una
   salida parcial presentada como válida.

5. **Pruebas por capas con artefacto servido.** Las pruebas unitarias/contract
   comprobarán conteo, cruce y diagnósticos; una integración ejecutará el build
   con fixtures positivos y negativos; una comprobación Chromium local abrirá la
   raíz de `dist/pages` y verificará que las rutas relativas del manifiesto y los
   efectos responden. La red externa se bloqueará y no se usarán los activos
   reales durante Apply/Verify pre-PR.

## Risks / Trade-offs

- **[Riesgo]** La ubicación física del manifiesto certificado puede variar entre
  #156 y el empaquetador. → Resolver la entrada mediante la ruta/configuración
  local vigente y verificarla con el fixture de #156; no introducir un segundo
  formato ni una ruta pública implícita.
- **[Riesgo]** El tamaño de 1.923 MP3 ralentiza la copia o las pruebas. → Usar
  fixtures pequeños con cardinalidad completa y validar que el conteo representa
  el lote; reservar los bytes reales para la evidencia autorizada del entorno.
- **[Riesgo]** Un archivo histórico Fola satisface una comprobación superficial
  de audio. → Clasificar por extensión, locale, manifiesto y tipo de recurso, y
  probar explícitamente el caso de ZIP-only.
- **[Riesgo]** Una validación posterior a una limpieza destructiva deja un
  `dist/pages` incompleto. → Ejecutar checks sobre staging temporal y reportar
  el fallo sin evidencia apta; el rollback elimina solo la salida generada,
  nunca los originales o manifiestos de entrada.

## Migration Plan

1. Añadir el contrato y fixtures de empaquetado, incluyendo catálogo completo,
   MP3 faltante, manifiesto faltante, rutas inseguras y ZIP-only.
2. Extender el empaquetador para copiar el catálogo certificado y los manifiestos,
   conservar los efectos y analizar el artefacto staging producido.
3. Ejecutar pruebas unitarias, de contrato y Chromium local con red externa
   bloqueada; registrar SHA, comandos, conteos y resultados en la evidencia de
   Apply/Verify.
4. Para rollback, retirar únicamente el delta del empaquetador y sus pruebas;
   no modificar los manifiestos/activos importados por #156 ni la preparación
   histórica Fola.
