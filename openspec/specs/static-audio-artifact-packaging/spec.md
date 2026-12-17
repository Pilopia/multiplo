# static-audio-artifact-packaging Specification

## Purpose

Define el empaquetado estático verificable del catálogo editorial MP3 aprobado
junto con sus manifiestos y los efectos WAV, distinguiendo ambos tipos de
recurso y rechazando artefactos incompletos antes de considerarlos aptos.

## Requirements

### Requirement: El artefacto contiene el catálogo MP3 trilingüe certificado

El empaquetador SHALL incluir en el artefacto estático exactamente 641 MP3
aprobados para cada locale `es-419`, `pt-BR` y `en-US`, junto con un manifiesto
concordante por locale. Cada entrada SHALL conservar su asociación
`locale`/`audio_id` y SHALL resolverse mediante una ruta relativa dentro del
artefacto, sin descargar, producir, sintetizar o sustituir audio durante el
build.

#### Scenario: Artefacto completo por locale

- **DADO** un catálogo importado y certificado con 641 entradas y MP3 válidos
  para cada uno de los tres locales
- **CUANDO** se construye y se abre el artefacto estático local
- **ENTONCES** contiene exactamente 641 MP3 por locale, 1.923 MP3 en total,
  los tres manifiestos concordantes y una ruta relativa existente para cada
  entrada

#### Scenario: Manifiesto y archivo mantienen su asociación

- **DADO** una entrada certificada con `locale`, `audio_id`, hash y ruta local
- **CUANDO** se analiza el artefacto producido
- **ENTONCES** el manifiesto apunta al MP3 del mismo locale e ID, el archivo
  existe dentro de la raíz del artefacto y su identidad de integridad coincide
  con la entrada certificada

### Requirement: La validación post-build rechaza paquetes incompletos

La validación SHALL inspeccionar el artefacto producido y SHALL certificarlo
como apto únicamente si están presentes todos los MP3 y manifiestos requeridos,
las rutas son relativas y seguras, no hay duplicados ni asociaciones extrañas y
el conteo por locale es exactamente 641. Ante cualquier defecto SHALL fallar de
forma atómica, no generar evidencia de paquete apto y SHALL identificar el
locale, `audio_id`, manifiesto, ruta o causa faltante cuando estén disponibles.

#### Scenario: Falta un MP3 aprobado

- **DADO** un catálogo válido salvo por un MP3 aprobado ausente del artefacto
- **CUANDO** se intenta construir o validar el paquete
- **ENTONCES** la validación falla, indica el locale y `audio_id` o ruta
  faltante y no genera evidencia de paquete apto

#### Scenario: Solo existe el ZIP histórico Fola

- **DADO** que el entorno contiene únicamente el ZIP histórico de 490 WAV Fola
  y no contiene el catálogo real de MP3 con sus manifiestos
- **CUANDO** se intenta construir o validar el artefacto de producto
- **ENTONCES** la validación falla indicando que faltan los MP3/manifiestos
  editoriales y no cuenta el ZIP histórico como catálogo de narración válido

### Requirement: Los efectos WAV se conservan separados de la narración MP3

El artefacto SHALL conservar los cuatro WAV de efectos existentes y sus rutas
relativas funcionales. La validación SHALL contarlos únicamente como efectos y
no SHALL sumarlos al conteo de 1.923 MP3 ni tratar los 490 WAV Fola históricos
como sustitutos o cumplimiento del catálogo editorial de narración.

#### Scenario: Efectos presentes junto al catálogo editorial

- **DADO** un catálogo MP3 completo y los cuatro WAV de efectos aprobados
- **CUANDO** se construye y analiza el artefacto
- **ENTONCES** los 1.923 MP3 cumplen el catálogo editorial, los cuatro WAV
  permanecen accesibles en sus rutas relativas y cada tipo de audio conserva su
  clasificación independiente

#### Scenario: Audio histórico no suplanta efectos ni MP3

- **DADO** que el ZIP Fola de 490 WAV está disponible pero falta un MP3 o un
  efecto WAV requerido
- **CUANDO** se valida el artefacto
- **ENTONCES** el resultado informa el recurso requerido que falta y no usa
  ningún WAV Fola histórico para ocultar el defecto

### Requirement: El empaquetado local no amplía el perímetro operativo

La construcción y el análisis SHALL usar entradas locales certificadas, formato
actual del artefacto y red externa bloqueada. No SHALL modificar Pages, DNS,
proxy, base path, workflows, API o infraestructura, ni SHALL consultar la API
pública, Drive o el ZIP histórico como fuente de aprobación del catálogo MP3.

#### Scenario: Validación reproducible sin red externa

- **DADO** fixtures locales sintéticos de catálogo, manifiestos y efectos con la
  red externa bloqueada
- **CUANDO** se ejecuta la construcción dos veces con las mismas entradas
- **ENTONCES** ambas validaciones inspeccionan el artefacto producido, informan
  los mismos conteos y asociaciones y no realizan solicitudes externas

#### Scenario: El artefacto respeta rutas relativas

- **DADO** un artefacto construido con todos los recursos válidos
- **CUANDO** se revisan las referencias de manifiestos y archivos desde su raíz
- **ENTONCES** ninguna referencia escapa de la raíz ni depende de una URL
  pública, prefijo físico nuevo o ruta absoluta del entorno de construcción
