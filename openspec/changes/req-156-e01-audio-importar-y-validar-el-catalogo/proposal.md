# Proposal

## Why

El catálogo aprobado de audio debe quedar disponible como una importación local,
reproducible y auditable antes de que los consumidores de voz puedan confiar en
él. Este Change cierra la validación de los tres lotes aprobados (`es-419`,
`pt-BR` y `en-US`) sin introducir generación de audio, transporte remoto en
tiempo de juego ni cambios de infraestructura.

## What Changes

- Reutilizar los importadores existentes de los incrementos #75–#78 para validar
  el TSV aprobado y los MP3 autorizados como entradas separadas.
- Validar exactamente 641 IDs y 641 archivos no vacíos por locale, para un total
  de 1.923 recursos únicos identificados por par `locale`/`audio_id`.
- Comprobar correspondencia de nombre/ruta, formato MP3, bytes, hash y
  asociación con la fila del TSV; informar faltantes, duplicados, vacíos,
  permisos insuficientes, archivos ausentes y registros inválidos con causa.
- Generar un manifiesto determinista por locale e ID que incluya ruta local,
  bytes y hash, además de los campos del contrato existente, sin sobrescribir
  originales ni duplicar entradas en una reimportación.
- Añadir una prueba negativa que impida certificar el catálogo ante cualquier
  defecto y una prueba positiva con fixtures sintéticos que certifique la forma
  completa del lote.
- Mantener el catálogo como insumo de build/QA local; no descargar desde Drive,
  regenerar audio, usar TTS/STT, añadir tráfico al juego ni activar tratamiento
  real de datos.

## Capabilities

### New Capabilities

<!-- No se crea una capability nueva: el contrato existente ya es el dueño de
     la importación editorial de TSV/MP3. -->

### Modified Capabilities

- `editorial-manifest-importer`: extender la validación para certificar los
  tres lotes aprobados de 641 recursos y rechazar de forma trazable cualquier
  catálogo incompleto, duplicado, vacío, no MP3 o no coincidente.

## Impact

- Afecta los importadores y validadores locales reutilizados de #75–#78, sus
  fixtures sintéticos, el manifiesto reproducible y las pruebas unitarias/de
  contrato del catálogo.
- No modifica la API común, backend, Pages, DNS, proxy, workflows, publicación,
  juego invitado ni rutas de reproducción en tiempo de ejecución.
- La entrada real autorizada sigue siendo el TSV y la carpeta aprobados; la
  validación pre-PR se ejecutará con fixtures locales y red externa bloqueada.
- La evidencia de una importación real solo podrá certificarse si el ejecutor
  autorizado aporta los activos; una fixture nunca se presentará como evidencia
  real.
