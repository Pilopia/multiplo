# portuguese-editorial-completeness Specification

## Purpose

Define la cobertura editorial completa y verificable de portugués brasileño (`pt-BR`) para el inventario real de #62, preservando el juego invitado, la matemática, la accesibilidad y la activación segura de locales.

## Requirements

### Requirement: Completa las cadenas pt-BR del Request #74

El inventario `pt-BR` SHALL incluir las cadenas visibles, accesibles y de fallback de celebración, continuar, vestuario, equipar, quitar, mute y discrepancia editorial que este Change introduzca, con lenguaje infantil natural y sin exigir fases posteriores.

#### Scenario: Recorrido portugués del incremento

- **DADO** un perfil sintético con un accesorio desbloqueado y un logro nuevo
- **CUANDO** se recorre celebrar, continuar, abrir vestuario, equipar y quitar
- **ENTONCES** cada texto resuelve en `pt-BR`, conserva la marca Múltiplo y el juego sigue funcional sin audio

### Requirement: El inventario real queda cubierto en portugués brasileño

El sistema SHALL mantener para `pt-BR` una entrada versionada por cada texto visible, plantilla, parámetro, plural, estado de error, accesibilidad y fallback de las vistas reales cubiertas por #62. No SHALL inventar pantallas, fases, plantillas ni cadenas de incrementos posteriores.

#### Scenario: Se recorre la matriz real de #62 en PT
- **DADO** cada vista y plantilla real alcanzable incluida en la matriz de #62
- **CUANDO** se recorre el producto con `pt-BR`
- **ENTONCES** cada texto visible resuelve su clave portuguesa, no hay mezcla de idiomas ni se exigen pantallas futuras

#### Scenario: No se habilitan vistas futuras
- **DADO** que una fase posterior todavía no existe o pertenece a #68 o a narración posterior
- **CUANDO** se valida la cobertura portuguesa
- **ENTONCES** esa fase queda fuera del inventario exigible y no se declara cubierta por este Change

### Requirement: El catálogo PT conserva lenguaje infantil, matemática y marca

Las cadenas `pt-BR` SHALL usar lenguaje infantil natural, incluyendo `tabuada` y `vezes` donde corresponda, y SHALL conservar variables, plurales, la orientación `a × b = a grupos de b`, factores 1–10 y ausencia de tabla 11. La marca visible SHALL ser Múltiplo; Fola SHALL aparecer solo como identificador técnico legado y el juego invitado SHALL seguir disponible.

#### Scenario: Se mantiene la semántica de una multiplicación
- **DADO** un texto que explica `3 × 2`
- **CUANDO** se renderiza en portugués brasileño
- **ENTONCES** comunica tres grupos de dos, conserva los factores y la semántica matemática, y no introduce una tabla 11

#### Scenario: Se conserva la identidad y el acceso gratuito
- **DADO** una vista de bienvenida o producto
- **CUANDO** se renderiza en `pt-BR`
- **ENTONCES** usa Múltiplo como marca, mantiene el lenguaje infantil y permite jugar gratis sin exigir cuenta

### Requirement: Los parámetros y plurales portugueses se validan

El catálogo SHALL conservar exactamente los placeholders declarados, validar singular, plural y cantidades representativas en portugués brasileño, y rechazar entradas incompletas con clave, locale, origen y diagnóstico. No SHALL mostrar llaves, categorías internas ni textos truncados al usuario.

#### Scenario: Se renderiza singular y plural
- **DADO** un mensaje portugués parametrizado con cantidades cero, uno y varias
- **CUANDO** se renderiza con datos sintéticos
- **ENTONCES** cada rama muestra una frase gramatical, conserva los valores interpolados y no expone la sintaxis del contrato

#### Scenario: Se rechaza un placeholder incompatible
- **DADO** una entrada `pt-BR` con marcador no declarado, plural sin `other` o parámetro incompatible
- **CUANDO** se ejecuta el validador
- **ENTONCES** falla identificando clave, locale, origen y el parámetro o plural inválido

### Requirement: PT se activa solo con cobertura completa

El sistema SHALL distinguir locale lógico y locale operativo y SHALL activar `pt-BR` únicamente cuando todas las claves portuguesas asignadas del inventario real estén presentes, validadas y sin errores. Los locales restantes SHALL conservar fixtures de contrato y no SHALL declararse listos prematuramente.

#### Scenario: PT incompleto conserva la preferencia sin habilitarse
- **DADO** que falta una clave asignada de `pt-BR`
- **CUANDO** se inicia o se solicita el cambio a portugués
- **ENTONCES** se conserva la preferencia lógica, se mantiene el idioma operativo anterior y PT no se declara completo

#### Scenario: PT completo se habilita
- **DADO** que todas las claves, parámetros, plurales y mapeos asignados de `pt-BR` pasan validación
- **CUANDO** se inicia la aplicación o se aplica el cambio manual
- **ENTONCES** `pt-BR` se vuelve operativo y todas las vistas cubiertas resuelven sin faltantes

### Requirement: El cambio de idioma conserva progreso e identidad

La activación de `pt-BR` SHALL conservar íntegros el progreso local, el checkpoint, la sesión, la evidencia, el namespace y los perfiles aislados al cambiar entre ES y PT. SHALL conservar el modo invitado, la selección adulta explícita, el enlace exacto `https://pilopia.com/familias/` y los estados visibles 401, 403, 423, 429 y red sin reintentos agresivos.

#### Scenario: Se cambia de idioma durante una partida
- **DADO** que existe progreso de juego en español con un checkpoint o estado local
- **CUANDO** el usuario cambia a `pt-BR` y continúa, o vuelve a ES
- **ENTONCES** la actividad, el progreso, la evidencia y el contexto permanecen intactos y solo cambia el texto visible

#### Scenario: Se conserva la frontera de identidad
- **DADO** una respuesta sintética 401, 403, 423, 429 o un fallo de red en la superficie adulta
- **CUANDO** la UI se muestra en portugués
- **ENTONCES** presenta el mensaje correspondiente, respeta la selección adulta y el enlace exacto de familias, ofrece juego local cuando corresponde y no reintenta indefinidamente

### Requirement: PT conserva responsive, accesibilidad y fallback textual

Las vistas portuguesas SHALL conservar foco visible, nombres accesibles, teclado, toque/clic y controles táctiles en 360 px, tablet y escritorio. Los textos largos SHALL envolverse sin recorte ni overflow horizontal; si falla audio, fuente, PWA o almacenamiento, el texto equivalente y la interacción SHALL permanecer disponibles.

#### Scenario: Se validan textos largos en tres tamaños
- **DADO** un recorrido sintético por bienvenida, actividad, ayuda, reto, recompensa, ajustes y cierre con textos largos en portugués
- **CUANDO** se navega a 360 px, tablet y escritorio con teclado y toque
- **ENTONCES** no hay recortes, overflow horizontal, pérdida de foco ni controles inaccesibles

#### Scenario: El fallback mantiene el juego funcional
- **DADO** que falta un audio, falla la fuente, no hay almacenamiento o la PWA no puede instalarse
- **CUANDO** se muestra una vista `pt-BR`
- **ENTONCES** el texto equivalente, la navegación y la actividad continúan disponibles sin bloqueo

### Requirement: La cobertura portuguesa respeta FIFO, privacidad y QA local

La validación SHALL respetar el orden `#53 → #58 → #59 → #62 → #67 → #68`, conservar #53 tal cual, no reabrir #11, exigir solo locales activos y fixtures restantes, usar mocks y datos sintéticos con red externa bloqueada, y no desplegar ni llamar a la API pública.

#### Scenario: Se valida el delta sin ampliar el alcance
- **DADO** que #62 está integrado y que #68 y narración son posteriores
- **CUANDO** se prepara y verifica este Change
- **ENTONCES** se conserva FIFO, no se reabren #53 ni #11, no se declaran futuros incrementos completados y no se usan datos infantiles reales ni servicios públicos
