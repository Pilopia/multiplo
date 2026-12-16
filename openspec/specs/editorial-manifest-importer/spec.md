# editorial-manifest-importer Specification

## Purpose

Define una importación local y reproducible de insumos editoriales TSV y MP3, con preflight independiente, validación de integridad y un manifiesto auditable por locale y `audio_id`.

## Requirements

### Requirement: Construye un manifiesto reproducible por recurso

El importador SHALL aceptar un TSV y MP3 locales, producir el mismo manifiesto para los mismos bytes de entrada y no sobrescribir los originales. Cada entrada SHALL estar identificada por `locale` y `audio_id` y SHALL contener `filename` o `relative_path`, texto exacto o hash, contexto o evento, SHA-256, bytes, `duration_ms`, `format`, `catalog_version`, `provenance` y `status`. La importación SHALL ser idempotente para las mismas entradas y versión de catálogo, sin duplicar recursos ni sobrescribir originales.

#### Scenario: Importación determinista de TSV y MP3
- **DADO** un TSV y un conjunto de MP3 locales verificables
- **CUANDO** se ejecuta el importador dos veces con las mismas entradas y versión de catálogo
- **ENTONCES** ambos manifiestos son equivalentes, no contienen duplicados por `locale` y `audio_id`, y los originales permanecen sin cambios

#### Scenario: Esquema completo por locale y audio
- **DADO** una fila válida del TSV asociada a un MP3
- **CUANDO** se genera su entrada de manifiesto
- **ENTONCES** la entrada conserva la identidad locale/audio, la referencia de archivo, el texto o hash, contexto/evento, hash SHA-256, bytes, duración, formato, versión, provenance y estado verificable

#### Scenario: Manifiesto determinista por recurso
- **DADO** una fila TSV `es-419` y un MP3 local asociado sin discrepancias
- **CUANDO** se valida y manifiesta el recurso
- **ENTONCES** la entrada conserva ID, locale, texto, contexto, ruta, hash, bytes, duración, formato, versión, provenance y estado verificable

#### Scenario: Reimportación idempotente
- **DADO** que la importación `es-419` ya fue ejecutada y sus originales permanecen en la entrada
- **CUANDO** se ejecuta nuevamente con los mismos bytes y versión
- **ENTONCES** no se crean duplicados, no se sobrescriben originales y el manifiesto resultante es equivalente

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

El importador SHALL rechazar el recurso concreto cuando el TSV sea inválido, el `audio_id` sea ambiguo, falte una asociación requerida, el hash no coincida o el MP3 no pueda decodificarse. SHALL conservar el diagnóstico y SHALL no fabricar, sustituir, transcribir ni crear un archivo alternativo. Cada recurso SHALL validarse individualmente contra `locale`, `audio_id`, texto y contexto del TSV, además de decodificación, SHA-256, bytes, duración, formato y ruta; el manifiesto SHALL registrar provenance y estado deterministas.

#### Scenario: Archivo corrupto
- **DADO** un MP3 corrupto o que no puede decodificarse
- **CUANDO** se importa el catálogo
- **ENTONCES** se rechaza ese recurso, se registra su locale, `audio_id` y error de validación, y no se genera un sustituto

#### Scenario: ID ambiguo
- **DADO** un TSV con más de una fila incompatible para el mismo locale y `audio_id`
- **CUANDO** se valida la entrada
- **ENTONCES** se rechaza la asociación concreta, se registra la ambigüedad y no se elige una fila arbitrariamente

#### Scenario: Discrepancia individual trazable
- **DADO** un recurso con ID, texto, contexto, hash, duración, ruta o decodificación discrepante
- **CUANDO** se procesa la fila
- **ENTONCES** se registra una discrepancia individual con URL, `audio_id`, `es-419` y el error exacto, sin ocultar el resto del manifiesto

### Requirement: Acepta fixtures ante fallo de transporte sin certificar realidad

Cuando el transporte externo falle y existan fixtures verificables, el importador SHALL permitir una importación basada en fixtures y SHALL registrar el bloqueo concreto de transporte. El resultado SHALL distinguir evidencia de fixture de evidencia real y no SHALL certificar la importación real. Un bloqueo SHALL quedar registrado como no confirmado.

#### Scenario: Fixture verificable con transporte bloqueado
- **DADO** un fallo identificado de transporte y fixtures locales válidos
- **CUANDO** se ejecuta el importador con fixtures
- **ENTONCES** produce el manifiesto de fixture, registra el bloqueo concreto y marca la evidencia como no certificación de importación real

### Requirement: Respeta la frontera del lote aprobado

El importador SHALL usar como referencias el TSV editorial canónico y la carpeta MP3 aprobada, aceptando como alcance de este Change los 641 recursos `es-419` aprobados y reutilizando el importador de #75. No SHALL volver a contar ni auditar el inventario de 1.923 MP3, no SHALL descargar el lote completo y SHALL limitar la comprobación de MP3 concretos a este Change y #76–#78. No SHALL producir, sintetizar o transcribir archivos ni usar TTS/STT en runtime.

#### Scenario: No descarga del lote completo
- **DADO** el inventario aprobado de 1.923 MP3, 641 por idioma
- **CUANDO** se prepara o valida este incremento
- **ENTONCES** no se vuelve a contar el inventario ni se descargan los 1.923 archivos, y solo se prueban muestras o fixtures autorizados

#### Scenario: Recurso inválido sin idioma sustituto
- **DADO** un recurso faltante o inválido para un locale
- **CUANDO** se procesa el manifiesto
- **ENTONCES** se conserva el estado de error y el texto equivalente, sin crear archivos ficticios ni sustituir el idioma

#### Scenario: Alcance `es-419` limitado a recursos accesibles
- **DADO** el TSV canónico y fixtures o archivos accesibles de la carpeta MP3 aprobada para `es-419`
- **CUANDO** se ejecuta la importación del issue #76
- **ENTONCES** se incorporan únicamente los recursos accesibles del locale `es-419`, se conserva su identidad y se registra el estado de cada recurso no incorporado

#### Scenario: Ausencia no certifica integración completa
- **DADO** que uno o más archivos requeridos de `es-419` no están accesibles o no pasan validación
- **CUANDO** se genera el resultado de importación
- **ENTONCES** el resultado no se certifica como integración completa y no afirma haber escuchado un audio cuya escucha no se realizó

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

#### Scenario: QA con transporte bloqueado
- **DADO** un fixture verificable y un mock de transporte bloqueado
- **CUANDO** se ejecutan las validaciones del importador
- **ENTONCES** no se navega a Drive ni a una URL pública, se registra el bloqueo concreto y el resultado distingue fixture de evidencia real

#### Scenario: Pendiente de recurso no inventa audio
- **DADO** un recurso `es-419` concreto ausente o corrupto
- **CUANDO** se solicita o valida la entrada
- **ENTONCES** se conserva el texto español, el juego puede continuar, se registra URL, ID, locale y error, no se usa otro idioma y se marca el pendiente concreto

### Requirement: Importa el lote portugués aprobado sin recontarlo

El importador SHALL incorporar únicamente los 641 MP3 `pt-BR` aprobados por el TSV canónico y la carpeta autorizada, reutilizando el importador previo de #75/#76. Cada recurso SHALL validarse individualmente por ID, texto, contexto, decodificación, SHA-256, bytes, duración, formato y ruta; SHALL conservar el original y SHALL producir un manifiesto reproducible e idempotente por `locale` y `audio_id`.

#### Scenario: Lote pt-BR validado individualmente

- **DADO** el inventario aprobado de 1.923 MP3, 641 por idioma, y un TSV y conjunto local verificable de `pt-BR`
- **CUANDO** se importa el lote portugués
- **ENTONCES** se incorporan solo los 641 recursos aprobados que pasan la correspondencia y la integridad, sin volver a contar el inventario ni crear archivos ficticios

#### Scenario: Discrepancia portuguesa individual

- **DADO** un recurso `pt-BR` ausente, corrupto o con ID, texto, contexto, hash, duración o ruta discrepante
- **CUANDO** se procesa su fila
- **ENTONCES** se conserva el diagnóstico individual con URL, ID, locale y error exacto, se mantiene el texto portugués y no se usa un recurso de otro idioma

#### Scenario: Reimportación portuguesa reproducible

- **DADO** un lote `pt-BR` ya importado con originales y manifiesto
- **CUANDO** se ejecuta de nuevo con los mismos bytes y versión de catálogo
- **ENTONCES** los originales permanecen sin cambios, no aparecen duplicados y el manifiesto resultante es equivalente

### Requirement: QA del lote portugués permanece local y aislado

Las validaciones de este lote SHALL ejecutarse con fixtures locales, mocks, datos sintéticos y red externa bloqueada. No SHALL navegar a Drive, MP3, la API pública u otros sitios, no SHALL usar datos infantiles reales ni SHALL declarar transporte real o despliegue cuando la evidencia sea de fixture.

#### Scenario: Fixture con transporte bloqueado

- **DADO** un fixture `pt-BR` verificable y un mock de transporte bloqueado
- **CUANDO** se ejecuta la validación local
- **ENTONCES** se registra el bloqueo concreto, se distingue evidencia de fixture de importación real y el juego invitado continúa disponible

### Requirement: Importa y valida el lote aprobado de audio en-US

El importador SHALL incorporar exactamente los 641 registros `en-US` aprobados por el TSV canónico y la carpeta editorial aprobada, reutilizando el contrato de manifiesto existente. Para cada registro SHALL validar ID, texto exacto, contexto, decodificación, hash, duración y ruta local, sin volver a contar el inventario global.

#### Scenario: Lote en-US válido

- **DADO** el TSV canónico y un fixture local de los 641 recursos aprobados
- **CUANDO** se ejecuta el importador en modo validación
- **ENTONCES** cada registro queda asociado a su ID, texto, contexto, hash, duración y ruta local, y el lote se acepta sin modificar registros de `es-419`, `pt-BR` u otros idiomas

#### Scenario: Registro en-US inconsistente

- **DADO** un registro cuyo ID, texto, contexto, decodificación, hash, duración o ruta no coincide con la fuente aprobada
- **CUANDO** se valida el lote
- **ENTONCES** la validación falla para ese registro y el diagnóstico identifica exactamente la URL de origen disponible, el ID, el locale `en-US` y el error concreto

### Requirement: Mantiene separadas las fuentes editoriales y el QA local

La obtención editorial del TSV SHALL ser independiente de la carpeta de audio, mientras que las pruebas SHALL usar fixtures locales sintéticos o recursos aprobados ya presentes y red externa bloqueada. El proceso SHALL no producir, sintetizar ni transcribir audio.

#### Scenario: QA sin acceso externo

- **DADO** un fixture local de manifiesto y recursos `en-US`
- **CUANDO** se ejecutan las validaciones del Change
- **ENTONCES** no se contactan Drive, la URL pública, la API común ni otro destino externo, y no se generan archivos ficticios para reemplazar audios faltantes

### Requirement: Certifica exactamente los tres lotes aprobados

La validación SHALL comprobar 641 IDs y 641 archivos válidos para cada locale
autorizado `es-419`, `pt-BR` y `en-US`, con 1.923 asociaciones únicas por
`locale`/`audio_id`. Solo SHALL certificar la importación cuando todos los
registros requeridos estén presentes, sean únicos y pasen las comprobaciones
del catálogo y del archivo.

#### Scenario: Catálogo completo por locale

- **DADO** un TSV aprobado y entradas locales verificables para `es-419`,
  `pt-BR` y `en-US`
- **CUANDO** se importa y valida el catálogo completo
- **ENTONCES** el resultado identifica 641 IDs válidos por locale, 1.923
  asociaciones únicas en total y certifica únicamente esos registros

#### Scenario: Conteo incompleto no certifica

- **DADO** un locale con menos de 641 filas o archivos válidos
- **CUANDO** termina la validación
- **ENTONCES** el resultado informa el locale, los IDs o archivos faltantes y
  no certifica la importación completa

### Requirement: Rechaza defectos de archivo con causa concreta

El validador SHALL rechazar la certificación ante un archivo vacío, duplicado,
ausente, sin permiso de lectura, con nombre o ruta no coincidente, o que no sea
un MP3 válido. Cada defecto SHALL identificar locale, `audio_id`, fila/origen
cuando esté disponible y una causa estable; la validación SHALL conservar los
diagnósticos y no SHALL sustituir, fabricar o regenerar el audio.

#### Scenario: Defectos negativos bloquean la certificación

- **DADO** un fixture que contiene un archivo vacío, un duplicado, un archivo
  ausente o un recurso no MP3
- **CUANDO** se valida el catálogo
- **ENTONCES** cada defecto queda reportado con su causa y el resultado no
  certifica el locale afectado ni el lote completo

#### Scenario: Permiso o nombre incorrecto es trazable

- **DADO** una fila cuyo archivo no puede leerse o cuyo nombre no coincide con
  el ID aprobado
- **CUANDO** se procesa esa fila
- **ENTONCES** se informa locale, ID, ruta y causa de permiso o discrepancia,
  sin elegir otro archivo ni otro idioma

### Requirement: El manifiesto certificado es reproducible y auditable

Para cada asociación válida, el manifiesto SHALL conservar `locale`,
`audio_id`, ruta local, bytes y hash SHA-256, junto con los campos requeridos
por el contrato editorial existente. Para los mismos bytes, versión y entradas
el resultado SHALL ser equivalente e idempotente; una evidencia de fixture
SHALL distinguirse de una importación real y no SHALL implicar acceso a Drive.

#### Scenario: Manifiesto positivo reproducible

- **DADO** un catálogo válido con los mismos bytes, versión y rutas de entrada
- **CUANDO** se ejecuta la validación dos veces
- **ENTONCES** ambos manifiestos contienen los mismos locales, IDs, rutas,
  bytes y hashes, sin duplicados ni modificación de originales

#### Scenario: Fixture no se presenta como activo real

- **DADO** un fixture sintético local con red externa bloqueada
- **CUANDO** se ejecuta la validación de contrato
- **ENTONCES** el manifiesto identifica la evidencia como fixture, registra que
  la importación real no fue confirmada y no navega a Drive ni a la API pública
