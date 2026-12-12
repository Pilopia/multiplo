# Spec Delta

## ADDED Requirements

### Requirement: Importa el lote es-419 esperado sin ampliar su frontera

El importador SHALL aceptar como alcance de este Change los 641 recursos `es-419` aprobados por el TSV editorial canónico y la carpeta MP3 autorizada, reutilizando el importador de #75. SHALL incorporar únicamente archivos accesibles y no SHALL volver a contar el inventario total de 1.923 MP3 ni descargarlo como auditoría.

#### Scenario: Importación de recursos es-419 accesibles

- **DADO** el TSV canónico y fixtures o archivos accesibles de la carpeta MP3 aprobada para `es-419`
- **CUANDO** se ejecuta la importación del issue #76
- **ENTONCES** se incorporan únicamente los recursos accesibles del locale `es-419`, se conserva su identidad y se registra el estado de cada recurso no incorporado

#### Scenario: No se audita nuevamente el inventario

- **DADO** el inventario aprobado de 1.923 MP3, con 641 recursos por idioma
- **CUANDO** se prepara o valida este incremento
- **ENTONCES** no se vuelve a contar ni descargar el lote completo y la evidencia queda limitada al alcance `es-419` de #76–#78

### Requirement: Valida cada asociación es-419 y genera evidencia verificable

Cada recurso importado SHALL validarse individualmente contra `locale`, `audio_id`, texto y contexto del TSV, además de decodificación, SHA-256, bytes, duración, formato y ruta. El manifiesto SHALL ser determinista, incluir el estado y la provenance por recurso, y SHALL registrar cada discrepancia con URL, ID, locale y error concreto.

#### Scenario: Recurso válido con manifiesto completo

- **DADO** una fila TSV `es-419` y un MP3 local asociado sin discrepancias
- **CUANDO** se valida y manifiesta el recurso
- **ENTONCES** la entrada conserva ID, locale, texto, contexto, ruta, hash, bytes, duración, formato, versión, provenance y estado verificable

#### Scenario: Discrepancias individuales

- **DADO** un recurso con ID, texto, contexto, hash, duración, ruta o decodificación discrepante
- **CUANDO** se procesa la fila
- **ENTONCES** se registra una discrepancia individual con URL, `audio_id`, `es-419` y el error exacto, sin ocultar el resto del manifiesto

### Requirement: Mantiene pendientes y no certifica una importación incompleta

Un recurso ausente, corrupto, ambiguo o no verificable SHALL conservar su error y el texto español equivalente. El importador SHALL marcar pendientes concretos y SHALL no certificar la integración completa mientras falten archivos requeridos; no SHALL fabricar archivos, sustituir idioma, sintetizar ni transcribir audio.

#### Scenario: Recurso ausente o corrupto

- **DADO** un recurso `es-419` concreto ausente o corrupto
- **CUANDO** se solicita o valida la entrada
- **ENTONCES** se conserva el texto español, el juego puede continuar, se registra URL, ID, locale y error, no se usa otro idioma y se marca el pendiente concreto

#### Scenario: Integración incompleta

- **DADO** que uno o más archivos requeridos de `es-419` no están accesibles o no pasan validación
- **CUANDO** se genera el resultado de importación
- **ENTONCES** el resultado no se certifica como integración completa y no afirma haber escuchado un audio cuya escucha no se realizó

### Requirement: Repite la importación sin duplicar ni sobrescribir

La importación SHALL ser idempotente para las mismas entradas y versión de catálogo: no SHALL duplicar recursos ni sobrescribir los originales, y dos ejecuciones equivalentes SHALL producir manifiestos equivalentes.

#### Scenario: Reimportación segura

- **DADO** que la importación `es-419` ya fue ejecutada y sus originales permanecen en la entrada
- **CUANDO** se ejecuta nuevamente con los mismos bytes y versión
- **ENTONCES** no se crean duplicados, no se sobrescriben originales y el manifiesto resultante es equivalente

### Requirement: Aísla la verificación local del transporte externo

El QA de este Change SHALL usar fixtures, mocks, datos sintéticos y red externa bloqueada. El acceso al TSV y a MP3 reales SHALL permanecer separado de la evidencia local; un bloqueo de transporte SHALL registrarse como no confirmado y no SHALL convertirse en certificación.

#### Scenario: QA local con transporte bloqueado

- **DADO** un fixture verificable y un mock de transporte bloqueado
- **CUANDO** se ejecutan las validaciones del importador
- **ENTONCES** no se navega a Drive ni a una URL pública, se registra el bloqueo concreto y el resultado distingue fixture de evidencia real
