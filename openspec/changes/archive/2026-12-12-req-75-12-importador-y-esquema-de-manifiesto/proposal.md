# Proposal

## Why

El trabajo editorial necesita una entrada local, reproducible y verificable para relacionar el TSV canónico con muestras MP3 concretas por locale y `audio_id`, sin depender de una sesión del propietario ni alterar los originales. Request #75 habilita esa base de importación después de integrar #74 y deja evidencia explícita cuando el transporte real no puede verificarse.

## What Changes

- Crear un importador local determinista para TSV y MP3, ejecutable con fixtures verificables cuando falle el transporte.
- Ejecutar un preflight independiente del TSV y de al menos un MP3 por locale, distinguiendo TSV y MP3 y registrando URL, ID, locale y error concreto.
- Generar un manifiesto versionado por locale y `audio_id` con `filename` o `relative_path`, texto exacto o hash, contexto o evento, SHA-256, bytes, `duration_ms`, formato, `catalog_version`, provenance y estado.
- Validar sintaxis del TSV, identificadores no ambiguos, integridad/hash y decodificación de audio; rechazar el recurso inválido concreto sin fabricar sustitutos ni sobrescribir originales.
- Hacer la importación idempotente y reproducible, sin duplicados, sin volver a contar el inventario aprobado y sin descargar los 1.923 MP3 en este incremento.
- Mantener el texto equivalente, el juego invitado y la navegación funcionales cuando falte audio; no añadir TTS/STT, audio generado, runtime de red ni despliegue.
- Limitar el alcance a Pilopia/multiplo, con QA local sintético y red externa bloqueada durante pruebas; el acceso editorial real, si se requiere fuera de QA, queda como evidencia separada y no se certifica ante fallo.

## Capabilities

### New Capabilities

- `editorial-manifest-importer`: importación reproducible de TSV y MP3 locales, preflight de transporte, validación de recursos y generación de manifiesto auditable.

### Modified Capabilities

- `editorial-voice-mapping`: sustituye exclusivamente la frontera del Request #74 para permitir consumir el manifiesto local de #75 y registrar integridad/provenance, conservando los eventos reales, locales, texto equivalente, fallback y límites de inventario.

## Impact

- Añadirá tooling, fixtures sintéticos, esquema de manifiesto, validadores y pruebas locales dentro del repositorio; no modifica la PWA durante runtime ni crea backend.
- Depende del PR integrado de Request #74 y sustituye solo su fragmento correspondiente; no ejecuta el issue 60 completo, no reabre #53 ni sus predecesores y no anticipa #76–#78.
- Afecta los contratos de datos editoriales y de QA, pero no la API común, Pages, DNS, Cloudflare, workflows, base path, otros repositorios, mini me ni despliegues.
