# english-editorial-completeness Specification

## Purpose

Define the complete, testable United States English editorial dictionary for
the real #62 inventory, including natural child-facing text and its safe locale
integration without importing or producing audio.

## Requirements

### Requirement: Completa las cadenas en-US del Request #74

El inventario `en-US` SHALL incluir las cadenas visibles, accesibles y de fallback de celebración, continuar, vestuario, equipar, quitar, mute y discrepancia editorial que este Change introduzca, con inglés estadounidense comprensible y sin exigir incrementos posteriores.

#### Scenario: Recorrido inglés del incremento

- **DADO** un perfil sintético con un accesorio desbloqueado y un logro nuevo
- **CUANDO** se recorre celebrar, continuar, abrir vestuario, equipar y quitar
- **ENTONCES** cada texto resuelve en `en-US`, conserva la marca Múltiplo y el juego sigue funcional sin audio

### Requirement: El inventario real queda cubierto en inglés estadounidense
El sistema SHALL mantener para `en-US` una entrada versionada por cada texto
visible, plantilla, parámetro, plural, estado de error, accesibilidad, PWA y
fallback de las vistas reales incluidas en la matriz de #62. No SHALL inventar
vistas, fases, plantillas ni claves de incrementos posteriores.

#### Scenario: Se recorre la matriz real de #62 en EN
- **Dado** cada vista y plantilla real alcanzable incluida en la matriz de #62
- **Cuando** se recorre el producto con `en-US`
- **Entonces** cada texto visible resuelve su clave inglesa, no hay mezcla de
  idiomas ni quedan claves ausentes, y no se exigen pantallas futuras

#### Scenario: No se habilitan vistas futuras
- **Dado** que una fase posterior todavía no existe o pertenece a narración u
  otro incremento posterior
- **Cuando** se valida la cobertura inglesa
- **Entonces** esa fase queda fuera del inventario exigible y no se declara
  cubierta por este Change

### Requirement: El catálogo EN conserva lenguaje infantil, matemática y marca
Las cadenas `en-US` SHALL usar inglés estadounidense natural y comprensible para
un niño de seis años, conservar variables, plurales y la orientación
`a × b = a grupos de b`, factores 1–10 y ausencia de tabla 11. La marca visible
SHALL ser `Múltiplo`; `Fola` SHALL aparecer solo como identificador técnico
legado y el juego invitado SHALL seguir disponible.

#### Scenario: Se mantiene la semántica de una multiplicación
- **Dado** un texto que explica `3 × 2`
- **Cuando** se renderiza en `en-US`
- **Entonces** comunica tres grupos de dos, conserva los factores y la semántica
  matemática, y no introduce una tabla 11

#### Scenario: Se conserva la identidad y el acceso gratuito
- **Dado** una vista de bienvenida o producto
- **Cuando** se renderiza en `en-US`
- **Entonces** usa `Múltiplo` como marca, emplea lenguaje infantil natural y
  permite jugar gratis sin exigir cuenta

### Requirement: El mapeo editorial EN usa únicamente columnas canónicas
El catálogo SHALL consumir el glosario y el mapeo evento/clave/`audio_id` desde
las columnas inglesas reales del TSV canónico, conservando URL, ID, locale y
error cuando se registra un problema. No SHALL inventar nombres de columnas,
crear archivos ficticios, sustituir un idioma por otro ni mezclar el acceso
editorial al TSV con el acceso a audio.

#### Scenario: Se importan las columnas inglesas reales
- **Dado** el TSV canónico accesible y sus columnas inglesas documentadas
- **Cuando** se construye o valida el catálogo `en-US`
- **Entonces** cada entrada y mapeo usa únicamente esas columnas, conserva su
  clave/evento/`audio_id` y el acceso editorial al TSV es independiente del
  acceso a audio

#### Scenario: Se diagnostica un error editorial concreto
- **Dado** un error de una fila inglesa del TSV
- **Cuando** se registra o muestra el diagnóstico
- **Entonces** incluye URL, ID, locale y error, sin inventar un archivo o
  reemplazar el texto por el de otro idioma

### Requirement: Los parámetros, plurales y placeholders EN se validan con vista
El catálogo SHALL conservar exactamente los placeholders declarados, validar
singular, plural y cantidades representativas en `en-US`, y rechazar entradas
incompletas o inválidas identificando clave, locale, vista y origen. No SHALL
mostrar llaves, categorías internas ni textos truncados al usuario.

#### Scenario: Se renderizan cantidades representativas
- **Dado** un mensaje inglés parametrizado con cantidades cero, uno y varias
- **Cuando** se renderiza con datos sintéticos
- **Entonces** cada rama muestra una frase natural, conserva los valores
  interpolados y no expone la sintaxis del contrato

#### Scenario: Se rechaza un placeholder inválido con contexto suficiente
- **Dado** un placeholder inválido en una plantilla de una vista `en-US`
- **Cuando** se ejecuta el validador
- **Entonces** falla indicando la clave, el locale, la vista, el origen y el
  placeholder o parámetro incompatible

### Requirement: EN se activa solo con cobertura completa
El sistema SHALL distinguir locale lógico y locale operativo y SHALL activar
`en-US` únicamente cuando todas las claves inglesas asignadas del inventario
real estén presentes, validadas y sin errores. ES, PT y EN SHALL permanecer
disponibles para selección conforme a su estado real, y los locales de fases
posteriores SHALL conservar fixtures sin declararse listos prematuramente.

#### Scenario: EN incompleto conserva la preferencia sin habilitarse
- **Dado** que falta una clave asignada de `en-US`
- **Cuando** se inicia o se solicita el cambio a inglés
- **Entonces** se conserva la preferencia lógica, se mantiene el idioma
  operativo anterior y EN no se declara completo

#### Scenario: EN completo se habilita
- **Dado** que todas las claves, parámetros, plurales y mapeos asignados de
  `en-US` pasan validación
- **Cuando** se inicia la aplicación o se aplica el cambio manual
- **Entonces** `en-US` se vuelve operativo y todas las vistas cubiertas
  resuelven sin faltantes

### Requirement: El cambio de idioma conserva progreso, checkpoint e identidad
La activación de `en-US` SHALL conservar íntegros el progreso local, el
checkpoint, la sesión, la evidencia, el namespace y los perfiles aislados al
cambiar entre ES, PT y EN. SHALL conservar el modo invitado, la selección adulta
explícita, el enlace exacto `https://pilopia.com/familias/` y los errores visibles
sin reintentos agresivos.

#### Scenario: Se conserva EN ante un navegador ES
- **Dado** una preferencia `en-US`, un checkpoint sintético y un navegador con
  preferencia ES
- **Cuando** se recarga la aplicación
- **Entonces** se conserva `en-US`, el checkpoint y el progreso, sin reemplazar
  la preferencia por la del navegador

#### Scenario: Se cambia de locale sin alterar el progreso
- **Dado** que ES, PT y EN están completos y existe progreso local
- **Cuando** se selecciona cualquiera de los tres locales
- **Entonces** cambia el texto y el atributo `lang`, pero no cambia el progreso,
  checkpoint, identidad ni sesión

### Requirement: EN conserva responsive, accesibilidad y fallback textual
Las vistas inglesas SHALL conservar foco visible, nombres accesibles, teclado,
toque/clic y controles táctiles en 360 px, tablet y escritorio. Los textos
largos SHALL envolverse sin recorte ni overflow horizontal; si falta audio,
fuente, PWA o almacenamiento, el texto equivalente y la interacción SHALL
permanecer disponibles.

#### Scenario: Se validan textos largos en tres tamaños
- **Dado** un recorrido sintético por bienvenida, actividad, ayuda, reto,
  recompensa, ajustes y cierre con textos ingleses largos
- **Cuando** se navega a 360 px, tablet y escritorio con teclado y toque
- **Entonces** no hay recortes, overflow horizontal, pérdida de foco ni
  controles inaccesibles

#### Scenario: El fallback mantiene el juego funcional
- **Dado** que falta un audio, falla la fuente, no hay almacenamiento o la PWA
  no puede instalarse
- **Cuando** se muestra el contenido correspondiente en `en-US`
- **Entonces** se conserva el texto equivalente, el juego sigue siendo
  funcional y la vista comunica su estado de forma accesible

### Requirement: La entrega EN respeta FIFO, privacidad, audio y QA local
El Change SHALL ejecutarse después de la integración de #67 y mantener el orden
`#53 → #58 → #59 → #62 → #67 → #68`. SHALL conservar #53 y #11 tal cual, usar
fixtures, mocks y datos sintéticos con red externa bloqueada, y no producir,
importar, sintetizar, transcribir ni usar MP3 o TTS/STT en runtime.

#### Scenario: Se valida el delta sin ampliar el alcance
- **Dado** que #67 es el predecesor inmediato y #11 permanece disabled
- **Cuando** se prepara y valida #68
- **Entonces** no se reabren #53 ni #11, no se exigen diccionarios de fases
  posteriores, no se modifican infraestructura o API, y no se despliega

#### Scenario: La falta de audio no impide jugar
- **Dado** que falta el audio asociado a una entrada inglesa
- **Cuando** se muestra el contenido correspondiente
- **Entonces** se muestra el texto equivalente y el juego continúa funcional

### Requirement: Completa la cobertura de audio editorial en-US aprobada

El inventario inglés SHALL exponer cada uno de los 641 audios aprobados con su ID estable, texto y contexto editorial, referencia local y estado de validación. La completitud de audio SHALL depender de que todos los registros pasen las validaciones del manifiesto, sin cambiar la completitud textual existente ni habilitar sustituciones de locale.

#### Scenario: Cobertura inglesa completa

- **DADO** que los 641 registros `en-US` pasan la validación del manifiesto
- **CUANDO** se consulta la cobertura editorial inglesa
- **ENTONCES** cada evento inglés resoluble tiene su audio aprobado y la cobertura se marca completa solo para `en-US`, conservando intactos `es-419` y `pt-BR`

#### Scenario: Cobertura inglesa incompleta

- **DADO** que falta, es inválido o no coincide al menos un registro `en-US`
- **CUANDO** se consulta la cobertura editorial
- **ENTONCES** `en-US` no se marca completo para ese lote, el diagnóstico conserva el ID y locale afectados y el texto inglés equivalente sigue disponible
