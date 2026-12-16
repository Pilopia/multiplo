# Spec Delta

## ADDED Requirements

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
