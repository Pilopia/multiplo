# Design

## Context

Request #75 agrega una frontera de preparación editorial después de la integración de #74 y sustituye únicamente el fragmento autorizado de #60. La línea base ya separa texto visible, eventos y audio; el nuevo trabajo debe producir evidencia local reproducible sin convertir el juego en consumidor de red ni modificar la publicación autónoma.

## Goals / Non-Goals

**Goals:**

- Definir un formato de manifiesto determinista, explícito y auditable por `locale` y `audio_id`.
- Separar el preflight de transporte de la importación local y de la suite QA.
- Hacer que fixtures sintéticos puedan probar el flujo completo, incluidos errores de TSV, asociación, hash y decodificación.
- Entregar diagnósticos concretos y un estado de evidencia que distinga fixture, acceso confirmado, acceso fallido y recurso rechazado.

**Non-Goals:**

- Descargar o auditar nuevamente el lote completo de 1.923 MP3.
- Generar, sintetizar, transcribir o servir audio en runtime.
- Introducir backend, API, credenciales, cambios de Pages/DNS/Cloudflare/workflows o despliegue.
- Certificar transporte real cuando el preflight falla, ni reabrir #53, #60 completo o incrementos #76–#78.

## Decisions

### Manifiesto JSON canónico y ordenado

El manifiesto será un documento local versionado en formato JSON, con metadatos de catálogo y una colección de entradas. Las entradas se ordenarán por `locale` y `audio_id`; sus claves y valores se serializarán de forma estable para que dos ejecuciones con los mismos bytes produzcan la misma salida. Se elige JSON por ser inspeccionable y consumible sin añadir una dependencia o un servicio; un registro SQL o una base remota introduciría estado y alcance no autorizados.

Cada entrada conservará la referencia relativa al insumo, el texto exacto o un hash cuando el texto no se incluya, el contexto/evento, digest SHA-256, tamaño en bytes, duración en milisegundos, formato, `catalog_version`, provenance y estado. Los diagnósticos estarán separados del contenido válido para que un rechazo no se convierta en una sustitución silenciosa.

### Tres fases separadas

El flujo tendrá fases conceptuales independientes:

1. **Preflight:** verifica por separado el TSV y una muestra MP3 por locale desde el ejecutor autorizado y emite resultados con tipo de recurso, URL, locale, ID y error.
2. **Importación:** lee exclusivamente archivos locales o fixtures suministrados, valida y construye el manifiesto sin modificar entradas fuente.
3. **QA:** usa fixtures y mocks, bloquea red externa y comprueba reproducibilidad, duplicados, rechazos y fallback.

Se elige esta separación para impedir que una prueba local parezca evidencia de transporte real y para permitir trabajo verificable ante un bloqueo de Drive.

### Validación defensiva sin reparación implícita

La validación rechazará un archivo o asociación concreta ante TSV malformado, ID ambiguo, hash distinto o fallo de decodificación. El importador no intentará “arreglar” datos ni buscar otro idioma o archivo parecido. Esta decisión conserva trazabilidad y evita que un manifiesto aparentemente completo oculte un recurso incorrecto.

### Reutilización de tooling y fixtures existentes

La implementación deberá integrarse con el tooling Node y la estructura de pruebas ya declarados por el repositorio, sin agregar un framework pesado ni una dependencia externa para leer o verificar fixtures. Los fixtures de prueba serán pequeños, sintéticos y versionados únicamente cuando sean necesarios para demostrar el contrato.

### Integración editorial no bloqueante

La matriz de voz consumirá el manifiesto como referencia local validada, pero mantendrá texto visible, navegación, invitado y ausencia de audio como estados funcionales. La PWA no ejecutará el importador, no hará preflight al abrirse y no descargará MP3.

## Risks / Trade-offs

- **[Transporte editorial inaccesible]** → Registrar URL, tipo, locale, ID y error exacto; continuar con fixtures, marcando la evidencia como no certificación real.
- **[Decodificación dependiente de plataforma]** → Validar con una herramienta reproducible disponible en el ejecutor y conservar el error concreto; no sustituir el archivo.
- **[Orden o serialización no determinista]** → Normalizar locales/IDs, ordenar entradas y fijar la serialización antes de comparar manifiestos.
- **[Confusión entre texto editorial y texto UI]** → Mantener columnas TSV independientes y guardar el texto visible solo como referencia explícita, sin usar el campo TTS para reemplazarlo.
- **[Fuga de red durante QA]** → Usar mocks/fixtures y una prueba que falle si se intenta acceder a URLs externas; el preflight real queda fuera de la suite local.
- **[Fallo de un recurso que interrumpe el juego]** → Mantener estados de error no bloqueantes y verificar el fallback textual y la navegación en las pruebas editoriales.

## Migration Plan

No hay migración de producción ni despliegue. Tras integrar el PR de #74, se incorporará el tooling y el esquema dentro de este Change, se ejecutarán las pruebas locales con fixtures y se actualizará la spec mediante el flujo OpenSpec solo después de implementar y verificar el comportamiento real. El rollback consiste en retirar el tooling y sus artefactos del mismo PR; los originales y la PWA no se modifican.
