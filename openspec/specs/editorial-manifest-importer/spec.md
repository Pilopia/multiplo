# editorial-manifest-importer Specification

## Purpose

Define una importación local y reproducible de insumos editoriales TSV y MP3, con preflight independiente, validación de integridad y un manifiesto auditable por locale y `audio_id`.

## Requirements

### Requirement: Construye un manifiesto reproducible por recurso

El importador SHALL aceptar un TSV y MP3 locales, producir el mismo manifiesto para los mismos bytes de entrada y no sobrescribir los originales. Cada entrada SHALL estar identificada por `locale` y `audio_id` y SHALL contener `filename` o `relative_path`, texto exacto o hash, contexto o evento, SHA-256, bytes, `duration_ms`, `format`, `catalog_version`, `provenance` y `status`.

#### Scenario: Importación determinista de TSV y MP3

- **DADO** un TSV y un conjunto de MP3 locales verificables
- **CUANDO** se ejecuta el importador dos veces con las mismas entradas y versión de catálogo
- **ENTONCES** ambos manifiestos son equivalentes, no contienen duplicados por `locale` y `audio_id`, y los originales permanecen sin cambios

#### Scenario: Esquema completo por locale y audio

- **DADO** una fila válida del TSV asociada a un MP3
- **CUANDO** se genera su entrada de manifiesto
- **ENTONCES** la entrada conserva la identidad locale/audio, la referencia de archivo, el texto o hash, contexto/evento, hash SHA-256, bytes, duración, formato, versión, provenance y estado

### Requirement: Ejecuta preflight independiente y clasifica transporte

El preflight SHALL comprobar por separado el acceso al TSV y a al menos un MP3 por locale desde el ejecutor, sin credenciales del propietario. Cada resultado SHALL distinguir `tsv` de `mp3` e identificar URL, `audio_id` cuando aplique, locale y error concreto; un fallo SHALL quedar registrado como no confirmado y no SHALL certificarse como acceso real.

#### Scenario: Acceso autorizado requerido

- **DADO** un TSV no accesible anónimamente
- **CUANDO** se ejecuta el preflight desde un ejecutor autorizado
- **ENTONCES** se usa únicamente el acceso autorizado disponible o se registra el error exacto, y el resultado distingue el recurso TSV sin declarar confirmado el acceso si falla

#### Scenario: Muestra MP3 por idioma

- **DADO** una lista de locales y una referencia MP3 por locale
- **CUANDO** se ejecuta el preflight
- **ENTONCES** cada muestra se prueba independientemente del TSV y el resultado identifica tipo MP3, URL, locale, `audio_id` y error concreto si existe

### Requirement: Valida entradas y decodificación sin sustitutos

El importador SHALL rechazar el recurso concreto cuando el TSV sea inválido, el `audio_id` sea ambiguo, falte una asociación requerida, el hash no coincida o el MP3 no pueda decodificarse. SHALL conservar el diagnóstico y SHALL no fabricar, sustituir, transcribir ni crear un archivo alternativo.

#### Scenario: Archivo corrupto

- **DADO** un MP3 corrupto o que no puede decodificarse
- **CUANDO** se importa el catálogo
- **ENTONCES** se rechaza ese recurso, se registra su locale, `audio_id` y error de validación, y no se genera un sustituto

#### Scenario: ID ambiguo

- **DADO** un TSV con más de una fila incompatible para el mismo locale y `audio_id`
- **CUANDO** se valida la entrada
- **ENTONCES** se rechaza la asociación concreta, se registra la ambigüedad y no se elige una fila arbitrariamente

### Requirement: Acepta fixtures ante fallo de transporte sin certificar realidad

Cuando el transporte externo falle y existan fixtures verificables, el importador SHALL permitir una importación basada en fixtures y SHALL registrar el bloqueo concreto de transporte. El resultado SHALL distinguir evidencia de fixture de evidencia real y no SHALL certificar la importación real.

#### Scenario: Fixture verificable con transporte bloqueado

- **DADO** un fallo identificado de transporte y fixtures locales válidos
- **CUANDO** se ejecuta el importador con fixtures
- **ENTONCES** produce el manifiesto de fixture, registra el bloqueo concreto y marca la evidencia como no certificación de importación real

### Requirement: Respeta la frontera del lote aprobado

El importador SHALL usar como referencias el TSV editorial canónico y la carpeta MP3 aprobada, no SHALL volver a contar ni auditar el inventario de 1.923 MP3, no SHALL descargar el lote completo y SHALL limitar la comprobación de MP3 concretos a este Change y #76–#78. No SHALL producir, sintetizar o transcribir archivos ni usar TTS/STT en runtime.

#### Scenario: No descarga del lote completo

- **DADO** el inventario aprobado de 1.923 MP3, 641 por idioma
- **CUANDO** se prepara o valida este incremento
- **ENTONCES** no se vuelve a contar el inventario ni se descargan los 1.923 archivos, y solo se prueban muestras o fixtures autorizados

#### Scenario: Recurso inválido sin idioma sustituto

- **DADO** un recurso faltante o inválido para un locale
- **CUANDO** se procesa el manifiesto
- **ENTONCES** se conserva el estado de error y el texto equivalente, sin crear archivos ficticios ni sustituir el idioma

### Requirement: Aísla QA y conserva el juego invitado

La validación SHALL ejecutarse localmente con datos sintéticos, mocks y red externa bloqueada. SHALL limitarse a Pilopia/multiplo y no SHALL modificar infraestructura, DNS, Cloudflare, Pages, workflows, base path, API común, otros repositorios o mini me, ni desplegar. La ausencia de audio SHALL conservar funcionales el texto, el juego gratuito como invitado y la navegación.

#### Scenario: QA local sin red externa

- **DADO** un fixture sintético y un mock de preflight
- **CUANDO** se ejecutan las pruebas del importador
- **ENTONCES** no se navega a Drive, MP3, API pública o sitios públicos, no se usan datos infantiles reales y no se declara despliegue

#### Scenario: Fallback ante audio ausente

- **DADO** una entrada de manifiesto ausente, inválida o no confirmada
- **CUANDO** el juego usa el evento asociado
- **ENTONCES** permanece visible el texto equivalente, el modo invitado y la navegación continúan funcionando y no se exige audio para jugar
