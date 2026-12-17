# Proposal

## Why

El catálogo de audio aprobado ya puede importarse y validarse localmente por
`locale` y `audio_id` gracias a #156, pero el empaquetador estático actual solo
comprueba el inventario histórico Fola de 490 WAV y no demuestra que el
artefacto publicado contenga los MP3 editoriales ni sus manifiestos. Request
#157 cierra esa brecha de auditoría: el paquete de producto debe analizarse
después de construirse y no puede marcarse apto si falta cualquier entrada del
catálogo real.

## What Changes

- Ajustar el empaquetador local existente para copiar al artefacto estático los
  641 MP3 aprobados de cada locale (`es-419`, `pt-BR` y `en-US`) y los tres
  manifiestos concordantes usando rutas relativas estáticas y seguras.
- Validar el artefacto producido, no solo el árbol fuente: comprobar exactamente
  1.923 MP3, su asociación con los manifiestos, unicidad, existencia, rutas
  relativas y metadatos de integridad disponibles en el catálogo certificado.
- Hacer que el build falle antes de generar evidencia de paquete apto cuando
  falta un MP3, un manifiesto, una asociación o existe únicamente el ZIP
  histórico Fola.
- Conservar los cuatro WAV de efectos funcionales y distinguirlos del catálogo
  de narración MP3; los 490 WAV Fola históricos no cuentan para completar la
  narración editorial de este Change.
- Añadir pruebas positiva y negativa sobre el artefacto generado, incluyendo
  diagnóstico del locale, `audio_id`, ruta o manifiesto faltante.
- Mantener el formato actual del artefacto y las rutas relativas existentes,
  sin cambiar Pages, DNS, proxy, base path, workflows, API, infraestructura,
  reproducción runtime ni producir o sintetizar audio.

## Capabilities

### New Capabilities

- `static-audio-artifact-packaging`: empaquetado y validación post-build del
  catálogo editorial MP3 trilingüe y de los efectos WAV dentro del artefacto
  estático, con rechazo atómico ante catálogo incompleto.

### Modified Capabilities

- Ninguna. `editorial-manifest-importer` de #156 sigue siendo el dueño de la
  importación y certificación del catálogo; `fola-audio-assets` sigue
  describiendo el paquete histórico Fola y no se reutiliza como evidencia de
  narración MP3 de este Change.

## Impact

- Afecta el script local de construcción de `dist/pages`, su allowlist de
  extensiones/rutas y las pruebas de build/contrato que inspeccionan el artefacto
  producido.
- Consume como entrada el catálogo y los manifiestos certificados por #156;
  no crea una segunda fuente de verdad ni modifica los originales importados.
- Conserva los assets WAV de efectos y la ejecución invitada/fallback textual.
- La validación pre-PR usa fixtures sintéticos, servidor local y red externa
  bloqueada; no consulta el ZIP histórico, Drive, la API pública ni staging y
  no declara publicación, despliegue o transporte real.
