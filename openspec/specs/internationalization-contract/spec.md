# internationalization-contract Specification

## Purpose

Define a typed, incrementally deliverable internationalization contract for
Múltiplo that can inventory real views and reject invalid catalogs without
changing the existing guest game or enabling incomplete locales.

## Requirements

### Requirement: El contrato i18n representa mensajes tipados y locales autorizados
El sistema SHALL representar cada entrada con una clave estable, locale, texto,
contexto y parámetros declarados; SHALL permitir interpolación, plurales y un
`audio_id` opcional. Una clave SHALL cumplir la gramática `clave := segmento
("." segmento)*`, donde `segmento := [a-z][a-z0-9]*`. Un marcador de parámetro
simple SHALL cumplir `{nombre}`, donde `nombre := [a-z][a-z0-9]*`. Un plural
SHALL cumplir exactamente `{plural:nombre|categoria=texto;...;other=texto}`:
`nombre` usa la misma gramática, cada `categoria` es una de `zero`, `one`,
`two`, `few`, `many` u `other`, no puede repetirse y debe existir exactamente
una rama `other`; `texto` no contiene llaves ni punto y coma. Las ramas pueden
contener texto literal y marcadores simples válidos. Los nombres usados en
marcadores y plurales SHALL estar declarados en los parámetros de la entrada,
y el parámetro de un plural SHALL ser numérico.

El contrato SHALL reconocer `es-419`, `pt-BR` y `en-US` como locales autorizados
y SHALL declarar `es` como alias heredado explícito de `es-419`. El alias solo
resuelve al catálogo `es-419` y no habilita un cuarto locale. Un locale sin
catálogo completo SHALL permanecer no habilitado y el idioma operativo actual
SHALL seguir resolviendo mensajes.

#### Scenario: Se carga el contrato base sin cambiar el idioma operativo
- **Dado** el frontend autónomo de Pilopia/multiplo tras la integración de #53
- **Cuando** se inicializa la base i18n con los locales autorizados
- **Entonces** se obtiene una representación tipada de claves, contexto,
  parámetros, interpolación, plurales y `audio_id` opcional, el idioma actual
  sigue operativo mediante el alias heredado `es → es-419`, se conserva el
  valor operativo `language: es`, y ningún locale incompleto queda habilitado

#### Scenario: Se extiende una base existente
- **Dado** que la línea base contiene infraestructura i18n reutilizable
- **Cuando** se integra el contrato del Request #58
- **Entonces** se extiende esa infraestructura y no se crea una segunda fuente
  incompatible de resolución o validación

### Requirement: La validación rechaza catálogos inválidos con diagnóstico trazable
La validación SHALL fallar ante claves duplicadas, claves con formato inválido,
placeholders inválidos, plurales que no cumplen la sintaxis cerrada o parámetros
incompatibles. Cada error SHALL identificar la clave, el locale y el origen del
catálogo o fixture que lo produjo.

#### Scenario: Se rechaza una clave duplicada
- **Dado** un catálogo de prueba con la misma clave dos veces en un locale
- **Cuando** se ejecuta la validación
- **Entonces** falla e identifica la clave duplicada, el locale y el origen

#### Scenario: Se rechaza una entrada con contrato inválido
- **Dado** un catálogo con una clave que no cumple `segmento(.segmento)*`, un
  marcador distinto de `{nombre}`, un plural distinto de
  `{plural:nombre|categoria=texto;...;other=texto}`, o parámetros incompatibles
  con su mensaje
- **Cuando** se ejecuta la validación
- **Entonces** falla e identifica el tipo concreto de incompatibilidad, la clave,
  el locale y el origen

#### Scenario: Se acepta únicamente la gramática cerrada del contrato
- **Dado** una entrada con clave, marcadores simples y plural que cumplen las
  gramáticas declaradas, con una sola rama `other` y parámetros compatibles
- **Cuando** se ejecuta la validación
- **Entonces** se acepta la entrada sin normalizar ni modificar el catálogo

### Requirement: El inventario cubre únicamente cadenas de vistas reales
El inventario SHALL registrar para cada cadena real su clave, contexto y
parámetros, y SHALL incluir las vistas existentes de aventura, adultos, PWA,
accesibilidad, errores y offline. No SHALL exigir pantallas futuras ni convertir
la existencia de una cadena inventariada en traducción masiva.

#### Scenario: Se inventarían las vistas presentes
- **Dado** el conjunto de vistas realmente presente después de #53
- **Cuando** se genera o revisa el inventario
- **Entonces** cada cadena tiene clave, contexto y parámetros, y están cubiertas
  aventura, adultos, PWA, accesibilidad, errores y offline

#### Scenario: No se inventarían pantallas futuras
- **Dado** un requisito o pantalla posterior todavía no presente
- **Cuando** se valida el inventario de #58
- **Entonces** no se exige incorporarlo para que este contrato sea válido

### Requirement: Los consumidores conservan el juego y el fallback textual
La integración SHALL conservar el flujo del juego invitado, el progreso local y
el acceso adulto vigente, incluido el enlace exacto
`https://pilopia.com/familias/`. No SHALL crear un selector de idioma ni traducir
masivamente en este incremento. Si falta un audio asociado, SHALL existir texto
equivalente y el juego SHALL permanecer funcional; este Change no produce ni
comprueba transporte de MP3. La compatibilidad SHALL conservar `language: es`,
`<html lang="es">`, `manifest.webmanifest` y el respaldo `audioFallback` de la
línea base.

#### Scenario: Se integra i18n con progreso existente
- **Dado** un juego invitado con progreso local y flujo vigente
- **Cuando** se integra la infraestructura i18n
- **Entonces** el flujo y el progreso se conservan, no aparece selector de
  idioma, no se realiza traducción masiva y los valores heredados de idioma y
  fallback permanecen compatibles

#### Scenario: Falta un audio opcional
- **Dado** una entrada con `audio_id` ausente o no disponible
- **Cuando** se muestra el mensaje en el juego
- **Entonces** se presenta el texto equivalente y el juego continúa funcional

### Requirement: La entrega incremental usa fixtures y bloquea red y locales incompletos
La validación de #58 SHALL usar mocks, fixtures de contrato y datos sintéticos,
con red externa bloqueada. SHALL exigir solo los locales asignados o ya completos;
los restantes usarán fixtures de contrato y no se habilitarán prematuramente.
El acceso editorial a TSV, si se requiere, será independiente del acceso a
audio. No se producirán, sintetizarán ni transcribirán audios.

#### Scenario: Se valida sin red ni datos reales
- **Dado** un catálogo y fixtures sintéticos del Change
- **Cuando** se ejecuta QA local
- **Entonces** la validación usa únicamente mocks y datos sintéticos, no realiza
  llamadas externas y no trata datos infantiles reales

#### Scenario: Se mantiene el orden FIFO
- **Dado** que #53 es el predecesor inmediato y #11 permanece disabled
- **Cuando** se prepara #58
- **Entonces** se conserva el orden `#53 → #58 → #59 → #62 → #67 → #68`, no se
  reabre #53 ni #11 y no se exigen diccionarios completos de fases posteriores

#### Scenario: Un locale incompleto no se publica como listo
- **Dado** un locale restante con solo fixture de contrato
- **Cuando** se valida el estado de locales
- **Entonces** el locale no se marca habilitado y solo se comprueban los locales
  asignados o ya completos

### Requirement: El contrato respeta el alcance autónomo y los límites operativos
El Change SHALL limitarse a Pilopia/multiplo como PWA autónoma; tratará
`https://pilopia.com/multiplo/` como acceso externo, no como carpeta física ni
base path. No SHALL modificar infraestructura, DNS, Cloudflare, Pages, workflows,
la API común, otros repositorios o mini me, ni desplegar.

#### Scenario: Se verifica el alcance del contrato
- **Dado** el contrato transversal vigente del 2026-12-11
- **Cuando** se revisan los artefactos y validaciones de #58
- **Entonces** solo describen la PWA autónoma Múltiplo, conservan el juego
  invitado y no introducen cambios de infraestructura, despliegue o acceso
  físico a la URL pública
