# internationalization-contract Specification

## Purpose

Define a typed, incrementally deliverable internationalization contract for
Múltiplo that can inventory real views and reject invalid catalogs without
changing the existing guest game or enabling incomplete locales.

## Requirements

### Requirement: Localiza el vestuario y la celebración en los tres locales

Toda clave nueva de equipar, quitar, accesorio desbloqueado, celebración, continuar, mute, audio faltante y diagnóstico SHALL existir en `es-419`, `pt-BR` y `en-US` dentro del mismo Change. El locale lógico y el operativo SHALL conservar las reglas vigentes de completitud.

#### Scenario: Celebración localizada

- **DADO** una celebración de logro con un perfil sintético
- **CUANDO** se muestra en cada locale completo
- **ENTONCES** el texto, los nombres accesibles y los valores interpolados corresponden al locale activo sin exponer claves internas

#### Scenario: Cambio de idioma durante la celebración

- **DADO** una celebración visible y progreso local persistido
- **CUANDO** se cambia entre los locales autorizados
- **ENTONCES** solo cambia el texto y el atributo de idioma; no cambian logro, accesorio equipado, perfil, progreso ni sesión

### Requirement: Mute y fallback no bloquean la celebración

La celebración SHALL respetar `multiplo_sound_enabled`; con mute, audio ausente o error SHALL mostrar texto equivalente y permitir continuar sin reintentos agresivos ni llamada externa.

#### Scenario: Celebración silenciada

- **DADO** la preferencia de mute activa
- **CUANDO** se obtiene un logro nuevo
- **ENTONCES** no se reproduce voz ni efecto, se muestra el texto localizado y el usuario puede continuar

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
SHALL seguir resolviendo mensajes; tras #68, `en-US` SHALL estar completo para
el inventario exigible de #62.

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

#### Scenario: EN completo representa todas las entradas tipadas actuales
- **Dado** el inventario real de #62 y los tres diccionarios actuales completos
- **Cuando** se consulta la disponibilidad efectiva
- **Entonces** `en-US` se marca completo solo si todas sus entradas tipadas,
  parámetros, plurales y mapeos editoriales pasan validación

### Requirement: La validación rechaza catálogos inválidos con diagnóstico trazable
La validación SHALL fallar ante claves duplicadas, claves con formato inválido,
placeholders inválidos, plurales que no cumplen la sintaxis cerrada o parámetros
incompatibles. Cada error SHALL identificar la clave, el locale y el origen del
catálogo o fixture que lo produjo; cuando provenga de una plantilla, SHALL
identificar también la vista.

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

#### Scenario: Un placeholder inválido identifica la vista
- **Dado** un placeholder inválido en una plantilla de `en-US`
- **Cuando** se ejecuta la validación
- **Entonces** el diagnóstico incluye clave, locale, vista y origen además del
  error concreto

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

#### Scenario: El recorrido EN no mezcla idiomas
- **Dado** un recorrido `en-US` por las vistas y plantillas reales de #62
- **Cuando** se muestran sus textos
- **Entonces** cada clave resuelve una entrada inglesa disponible y no aparece
  texto de otro locale ni una clave ausente

### Requirement: Los consumidores conservan el juego y el fallback textual
La integración SHALL conservar el flujo del juego invitado, el progreso local y
el acceso adulto vigente, incluido el enlace exacto
`https://pilopia.com/familias/`. No SHALL traducir masivamente fuera del
inventario real. Si falta un audio asociado, SHALL existir texto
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

#### Scenario: Se cambia a EN sin alterar el estado educativo
- **Dado** un checkpoint y progreso sintéticos existentes
- **Cuando** se cambia de ES o PT a `en-US`
- **Entonces** solo cambia el texto visible y el atributo `lang`, sin alterar
  progreso, checkpoint, sesión o identidad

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

#### Scenario: EN usa fixtures locales durante QA
- **Dado** que el TSV editorial no debe consultarse desde las pruebas
- **Cuando** se ejecutan las validaciones de #68
- **Entonces** se usan fixtures sintéticos del contrato, se bloquea la red
  externa y se conserva el acceso editorial como responsabilidad independiente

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

### Requirement: Los consumidores adoptan selector y resolución sin traducción masiva
La integración SHALL conservar el flujo del juego invitado, el progreso local y
el acceso adulto vigente mientras ofrece la resolución y selección de idioma
definidas por este Change. No SHALL traducir masivamente ni habilitar catálogos
incompletos; SHALL conservar el fallback textual, `language: es`,
`<html lang="es">` y `manifest.webmanifest`.

#### Scenario: Se integra i18n con selector sin traducir masivamente
- **Dado** un juego invitado con progreso local y flujo vigente
- **Cuando** se integra la infraestructura i18n de este Change
- **Entonces** el flujo y el progreso se conservan, se ofrece el selector en las superficies autorizadas, no se realiza traducción masiva y los valores heredados de idioma y fallback permanecen compatibles

#### Scenario: EN habilitado aparece como opción operativa
- **Dado** que `en-US` ha pasado la cobertura completa y ES y PT están completos
- **Cuando** se presenta el selector
- **Entonces** las tres opciones están disponibles y la selección inglesa
  activa el catálogo `en-US`

### Requirement: La resolución pura prioriza preferencias y dispone de fallback estable
La resolución SHALL ser una operación pura que priorice una preferencia explícita
válida de invitado o perfil, después el primer idioma compatible de la lista del
navegador y después el país aproximado ya disponible, conforme a una tabla de
normalización documentada. Idiomas o países desconocidos SHALL resolver a
`en-US`; la resolución no SHALL crear un servicio, usar GPS, leer IP ni
almacenar ubicación.

#### Scenario: Prioriza la preferencia explícita
- **Dado** una preferencia explícita ES y un navegador PT
- **Cuando** se ejecuta la resolución pura
- **Entonces** el locale lógico resuelto es ES

#### Scenario: Usa el primer idioma compatible del navegador
- **Dado** un navegador cuyo primer idioma compatible es PT y no existe preferencia explícita
- **Cuando** se ejecuta la resolución pura
- **Entonces** el locale lógico resuelto es PT

#### Scenario: Usa país aproximado sin servicio nuevo
- **Dado** que existe un país aproximado ya disponible sin crear un servicio nuevo
- **Cuando** se ejecuta la resolución pura
- **Entonces** el país puede participar conforme a la normalización documentada, sin almacenarse

#### Scenario: Hace fallback a English
- **Dado** un idioma y un país desconocidos
- **Cuando** se ejecuta la resolución pura
- **Entonces** el locale lógico resuelto es `en-US`, equivalente a EN por defecto

### Requirement: Separa locale lógico de disponibilidad efectiva
El sistema SHALL conservar el locale lógico solicitado aunque su catálogo esté
incompleto y SHALL exponer por separado el idioma operativo existente. Solo un
locale marcado completo SHALL poder activarse; ES, PT y EN SHALL probarse con
fixtures de contrato sin declarar completos los diccionarios posteriores.

#### Scenario: Conserva preferencia mientras usa idioma operativo existente
- **Dado** que existen tres locales lógicos, incluidos ES, PT y EN, y el locale resuelto aún no está completo hasta #68
- **Cuando** se obtiene la resolución
- **Entonces** se conserva la preferencia lógica sin sobrescribirla y se muestra el idioma operativo existente

#### Scenario: Activa un locale cuando está completo
- **Dado** que un locale resuelto pasa a estar completo
- **Cuando** se inicia la aplicación de nuevo o se realiza un cambio manual
- **Entonces** se aplica ese locale

#### Scenario: Valida los tres locales con fixtures
- **Dado** que los diccionarios de fases posteriores aún pueden no estar completos
- **Cuando** se prueban los escenarios del resolver
- **Entonces** ES, PT y EN se validan con fixtures sin exigir diccionarios completos posteriores

#### Scenario: EN conserva la selección frente al navegador ES
- **Dado** una preferencia lógica `en-US` y un navegador ES
- **Cuando** se recarga la aplicación
- **Entonces** la preferencia efectiva sigue siendo EN si su catálogo está completo

### Requirement: Expone un selector accesible y emite el cambio de idioma
El selector SHALL aparecer en el encabezado y en ajustes con los endónimos
`Español`, `Português (Brasil)` y `English`. SHALL activar únicamente locales
completos, ser operable por teclado, toque y lector de pantalla, y emitir un
evento de cambio al aplicar una selección manual. El evento SHALL permitir que
la capa local de narración cancele cualquier audio activo antes de continuar la
transición, sin exigir audio real para validar el contrato.

#### Scenario: Muestra endónimos en superficies autorizadas
- **Dado** que el selector aparece en el encabezado y en ajustes
- **Cuando** se muestran sus opciones
- **Entonces** usa exactamente `Español`, `Português (Brasil)` y `English`

#### Scenario: No activa locales incompletos
- **Dado** que hay locales asignados, ya completos y otros incompletos
- **Cuando** se presenta o se cambia el idioma
- **Entonces** solo se activan los locales completos, los incompletos se validan con fixtures y no se declaran listos prematuramente

#### Scenario: Mantiene accesibilidad
- **Dado** un usuario que utiliza teclado, toque o lector de pantalla
- **Cuando** usa el selector de idioma
- **Entonces** el selector es accesible y cada opción comunica su nombre y estado

#### Scenario: Emite el evento manual
- **Dado** que el usuario cambia manualmente el idioma
- **Cuando** el cambio se aplica
- **Entonces** se emite un evento de cambio de idioma sin exigir audio real ni cancelación de narración

#### Scenario: Emite el evento manual y cancela narración activa
- **Dado** que el usuario cambia manualmente el idioma mientras una narración está activa
- **Cuando** el cambio se aplica
- **Entonces** se emite un evento de cambio de idioma que permite cancelar la narración anterior antes de continuar, sin exigir audio real para validar el selector

#### Scenario: El cambio inglés actualiza lang
- **Dado** que el usuario selecciona `English`
- **Cuando** la selección se aplica
- **Entonces** el texto se resuelve en `en-US` y el documento expone `lang="en-US"`

### Requirement: La entrega de idioma respeta privacidad, editorial y alcance
La resolución SHALL no obtener ni almacenar datos de ubicación. El Change SHALL
reutilizar los diccionarios y referencias TSV/MP3 aprobados sin recontar,
producir, sintetizar, transcribir ni usar TTS/STT en runtime; la comprobación de
transporte o integridad de MP3 queda limitada a #75–78. SHALL conservar el juego
equivalente en texto, el orden FIFO `#53 → #58 → #59 → #62 → #67 → #68`, el
alcance Pilopia/multiplo y QA local sintético con red externa bloqueada.

#### Scenario: No obtiene ubicación
- **Dado** el proceso de resolución de idioma
- **Cuando** determina el locale
- **Entonces** no usa GPS ni almacena IP o país

#### Scenario: No reabre la aprobación de audio
- **Dado** el inventario aprobado de 1.923 MP3 de ElevenLabs, 641 por idioma, y sus referencias TSV y MP3
- **Cuando** se trabaja en este cambio
- **Entonces** no se vuelven a contar, producir, sintetizar, transcribir ni usar TTS/STT en runtime, no se crean archivos ficticios ni se sustituye un idioma, y el texto equivalente y el juego siguen funcionando ante falta de audio

#### Scenario: Limita la comprobación de MP3
- **Dado** que los consumidores del TSV comprueban su propio acceso editorial
- **Cuando** se valida este cambio
- **Entonces** solo #75–78 comprueban transporte e integridad de MP3 concretos, sin reabrir la aprobación del lote

#### Scenario: Mantiene QA local y FIFO
- **Dado** que las validaciones requieren mocks y datos sintéticos y que el predecesor inmediato es #58
- **Cuando** se ejecutan las pruebas y se prepara la entrega
- **Entonces** la red externa permanece bloqueada, no se usan datos infantiles reales, no se reabre #53 ni #11 y no se despliega

### Requirement: La primera multiplicación usa textos localizados completos

Las consignas, estados y acciones nuevas de la primera multiplicación SHALL resolverse mediante el mecanismo existente de localización y SHALL tener equivalentes naturales en `es-419`, `pt-BR` y `en-US`. El texto SHALL poder interpolar los factores sin mostrar el motivo interno de selección ni revelar la solución antes de responder.

#### Scenario: Catálogo trilingüe de la actividad
- **DADO** el catálogo local de la primera multiplicación
- **CUANDO** se resuelven sus claves para `es-419`, `pt-BR` y `en-US`
- **ENTONCES** existen textos para consigna, reintento, confirmación, opción de continuar y estado previo al acierto, con parámetros declarados y sin solución embebida en la consigna

#### Scenario: Error y acierto conservan el idioma
- **DADO** un jugador con locale operativo válido
- **CUANDO** comete un error y después acierta
- **ENTONCES** ambos anuncios y la acción `Continuar` usan el mismo locale operativo, sin sustituir el juego invitado ni cambiar otras traducciones de la aplicación

### Requirement: Aventura infantil cubre todos sus estados en es-419, pt-BR y en-US
El catálogo e inventario i18n existentes (`es-419`, `pt-BR` y `en-US`) SHALL cubrir todas las cadenas visibles y accesibles de los estados infantiles de Aventura: bienvenida/regreso, fases (`warming`, `practice`, `closing`), consignas, controles y ejemplos reales de las seis familias de actividades (`multiplicacion` incluyendo representaciones B07/B10, `agrupaciones`, `sumas-repetidas`, `series-conteo`, `patrones`, `memoria-asociacion`), retos opcionales, salida segura, retroalimentación (pendiente, error/reintento, acierto), pistas y ayudas voluntarias (C02, B10 y ayuda de reto), abandono/interrupción y pantalla final infantil. Todas las claves y parámetros SHALL cumplir la gramática del contrato i18n sin exponer claves internas, sin mencionar tabla 11 y sin incluir opciones adultas, audio nuevo ni el resto del portal.

#### Scenario: Recorrido infantil de Aventura en los tres locales
- **DADO** un recorrido de Aventura en cada uno de los tres locales (`es-419`, `pt-BR` y `en-US`)
- **CUANDO** se juega una actividad, se observa una ayuda y se realiza un reintento hasta avanzar o cerrar
- **ENTONCES** los textos visibles y accesibles (`aria-label`, `role="status"`, botones, fases, consignas y retroalimentación) usan el locale elegido, no solo el atributo `lang`

#### Scenario: Todas las familias usan ejemplos reales localizados
- **DADO** las seis familias de actividades de Aventura en `es-419`, `pt-BR` y `en-US`
- **CUANDO** se validan el catálogo y el inventario i18n
- **ENTONCES** cada familia dispone de consignas, controles, etiquetas accesibles y mensajes de error/acierto en los tres locales con sus parámetros declarados y sin valores fijos en español

### Requirement: El cambio de idioma actualiza la UI infantil sin reiniciar la partida
Al cambiar el idioma manualmente durante una actividad o vista infantil de Aventura (`inicio`, `aventura`, `fin`), la interfaz SHALL re-renderizar inmediatamente los textos visibles y accesibles en el nuevo locale y SHALL conservar intactos el identificador de ciclo (`cycleId`), el progreso, la posición (`activityIndex` y `phase`), las estrellas, la evidencia y los intentos acumulados de la actividad en curso.

#### Scenario: Cambio de idioma con actividad empezada
- **DADO** una actividad de Aventura empezada con progreso, posición e intentos registrados
- **CUANDO** cambia de idioma mediante el selector y continúa jugando
- **ENTONCES** se conservan el ID de ciclo, el progreso, la posición y los intentos, y la UI visible y accesible se actualiza al nuevo idioma sin reiniciar la partida

### Requirement: Inicio, controles, ayuda y vestuario cubren es-419, pt-BR y en-US sin mostrar Fola
El catálogo e inventario i18n existentes (`es-419`, `pt-BR` y `en-US`) SHALL cubrir todas las cadenas visibles y accesibles de Inicio (encabezado, controles globales, ayuda, niveles 1–10 con sus estados y etiquetas accesibles, y pie institucional) y del vestuario (título, nombres de los cinco accesorios, controles de equipar/quitar/continuar, estado vacío y mensajes de celebración/respaldo). Toda mención visible o accesible de «Fola» (incluido «Vestuario de Fola», «Guarda-roupa da Fola», «Fola's wardrobe» y textos equivalentes de respaldo) SHALL sustituirse por «Múltiplo» sin alterar los identificadores técnicos legados que no se muestran, ni la estrella, los accesorios ni los desbloqueos existentes.

#### Scenario: Inicio y vestuario sin cadenas de otro idioma ni Fola visible o accesible
- **DADO** cada locale operativo (`es-419`, `pt-BR` y `en-US`)
- **CUANDO** se visita Inicio, se despliegan los niveles y se abre el vestuario
- **ENTONCES** los controles, ayuda, niveles, pie y vestuario muestran textos y nombres accesibles (`aria-label`, `alt`, `role="status"`, botones y encabezados) en el locale activo, sin mezclar cadenas de otro idioma y sin que aparezca «Fola» en texto visible ni accesible

#### Scenario: El vestuario conserva inventario, accesorios e identificadores técnicos al equipar
- **DADO** un perfil sintético o invitado con accesorios existentes desbloqueados bajo sus identificadores estables
- **CUANDO** se abre el vestuario y se equipa o quita un accesorio en cualquier locale
- **ENTONCES** el accesorio se equipa y persiste sobre la estrella sin migración ni reset, conservando el inventario, los desbloqueos y los identificadores técnicos internos existentes

### Requirement: El cambio de idioma actualiza Inicio, área adulta y vestuario en caliente
Al cambiar el idioma manualmente en `es-419`, `pt-BR` o `en-US` desde Inicio, el área adulta o el vestuario, la interfaz SHALL re-renderizar inmediatamente los textos visibles y accesibles de la superficie activa y de los controles globales sin recargar la página ni perder el estado de sesión, perfil seleccionado, niveles desbloqueados o accesorios equipados.

#### Scenario: Cambio de idioma con vestuario y área adulta abiertos
- **DADO** el usuario en Inicio con el área adulta o el vestuario abiertos y estado previo en sesión o inventario
- **CUANDO** cambia de idioma mediante el selector
- **ENTONCES** los textos visibles y accesibles se actualizan inmediatamente al nuevo locale sin perder la sesión, el perfil seleccionado, los niveles ni los accesorios equipados
### Requirement: Inicio habilita controles solo con locale coherente

La superficie inicial SHALL resolver el locale guardado o efectivo antes de habilitar controles de entrada. Durante esa resolución, el estado visible SHALL usar una sola variante lingüística coherente y, al habilitarse, todos los textos de Inicio, preparación y bienvenida SHALL pertenecer al locale efectivo.

#### Scenario: Locale en-US guardado no mezcla textos al cargar
- **DADO** una preferencia guardada `en-US` y una demora controlada de inicialización
- **CUANDO** el niño observa Inicio antes y después de que la aplicación esté lista
- **ENTONCES** no ve una mezcla visible de idiomas y los controles se habilitan solo con textos `en-US` coherentes

#### Scenario: Cada locale guardado conserva la coherencia inicial
- **DADO** una preferencia guardada `es-419`, `pt-BR` o `en-US`
- **CUANDO** la aplicación termina de preparar Inicio y la bienvenida
- **ENTONCES** los nombres de entrada, espera, continuación y fallback textual se muestran en el locale efectivo
