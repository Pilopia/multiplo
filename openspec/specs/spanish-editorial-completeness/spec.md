# spanish-editorial-completeness Specification

## Purpose

Define la cobertura editorial completa y verificable de español latinoamericano para las vistas reales de Múltiplo, manteniendo la matemática, la identidad del juego, el acceso invitado y la activación segura de locales.

## Requirements

### Requirement: Completa las cadenas es-419 del Request #74

El inventario `es-419` SHALL incluir las cadenas visibles, accesibles y de fallback de celebración, continuar, vestuario, equipar, quitar, mute y discrepancia editorial que este Change introduzca, sin exigir pantallas futuras.

#### Scenario: Recorrido español del incremento

- **DADO** un perfil sintético con un accesorio desbloqueado y un logro nuevo
- **CUANDO** se recorre celebrar, continuar, abrir vestuario, equipar y quitar
- **ENTONCES** cada texto resuelve en `es-419`, conserva la marca Múltiplo y el juego sigue funcional sin audio

### Requirement: El inventario editorial cubre todas las vistas reales alcanzables

El sistema SHALL mantener un inventario versionado de las vistas y plantillas reales alcanzables de bienvenida, continuidad, fases, ayudas, retos, recompensas, vestuario, adultos, ajustes, autenticación, PWA/offline y accesibilidad. Cada texto visible SHALL tener una clave estable, locale, contexto y parámetros declarados; el inventario no SHALL exigir pantallas de fases posteriores que aún no existan.

#### Scenario: Se recorre el inventario real en español
- **DADO** que existen vistas reales alcanzables después de #59
- **CUANDO** se revisa el inventario editorial de Múltiplo en español
- **ENTONCES** cada texto visible de esas vistas tiene una clave `es-419`, contexto y parámetros, y no quedan claves sin traducir en la experiencia alcanzable

#### Scenario: No se inventan pantallas futuras
- **DADO** que una fase posterior aún no está implementada
- **CUANDO** se valida la cobertura de este Change
- **ENTONCES** esa fase no se exige ni se declara cubierta por este delta

### Requirement: El catálogo es-419 conserva semántica matemática, variables y marca

Todas las cadenas `es-419` inventariadas SHALL conservar los placeholders declarados, la semántica de variables y plurales, la orientación `a×b = a grupos de b`, los factores 1–10 y la ausencia de tabla 11. La marca y la mascota/juego SHALL llamarse Múltiplo; Fola SHALL aparecer solo como identificador técnico legado y SHALL conservarse el acceso gratuito como invitado.

#### Scenario: Se conserva una operación dirigida
- **DADO** un texto que explica `3 × 2`
- **CUANDO** se renderiza en `es-419`
- **ENTONCES** comunica tres grupos de dos, conserva sus variables y no invierte los factores ni introduce tabla 11

#### Scenario: Se conserva la identidad y el invitado
- **DADO** una vista de producto con mascota y acción principal
- **CUANDO** se renderiza en español
- **ENTONCES** usa Múltiplo como nombre del juego, no presenta Fola como marca y mantiene `Jugar gratis` sin exigir cuenta

### Requirement: Los mensajes parametrizados y plurales se validan al renderizar

El catálogo SHALL validar que cada marcador y plural use parámetros declarados y SHALL producir español gramatical para singular, plural y cantidades representativas. Un error de plantilla SHALL identificar clave, locale y origen y no SHALL mostrar una cadena incompleta al usuario.

#### Scenario: Se renderiza singular y plural correctamente
- **DADO** un mensaje parametrizado para cero, uno y más de uno
- **CUANDO** se renderiza con valores sintéticos
- **ENTONCES** cada rama selecciona el texto correcto, conserva los valores interpolados y no muestra llaves ni categorías internas

#### Scenario: Se rechaza un placeholder incompatible
- **DADO** una entrada `es-419` cuyo marcador no está declarado o cuyo plural no tiene `other`
- **CUANDO** se ejecuta el validador
- **ENTONCES** falla con clave, locale, origen y diagnóstico del parámetro o plural inválido

### Requirement: Español solo se activa con cobertura completa

El resolver SHALL distinguir locale lógico y locale operativo y SHALL activar `es-419` únicamente cuando todas las claves del inventario asignado estén presentes, validadas y sin errores. Locales incompletos SHALL permanecer como fixtures de contrato y no SHALL declararse listos prematuramente; los locales restantes del intervalo #58–68 no SHALL bloquear este delta.

#### Scenario: Se mantiene el idioma operativo mientras falta cobertura
- **DADO** que `es-419` tiene una clave inventariada ausente
- **CUANDO** se inicia o cambia el idioma
- **ENTONCES** se conserva la preferencia lógica, pero no se habilita `es-419` como locale operativo ni se declara completa la cobertura

#### Scenario: Se activa español al completar el inventario
- **DADO** que todas las claves asignadas de `es-419` pasan validación
- **CUANDO** se inicia la aplicación o se aplica el cambio manual
- **ENTONCES** `es-419` puede activarse y sus vistas resuelven sin fallback por clave faltante

### Requirement: Se preservan identidad, continuidad y acceso adulto existentes

La integración SHALL conservar el modo invitado, el progreso local, los perfiles aislados y el enlace exacto `https://pilopia.com/familias/`. SHALL cubrir estados visibles 401, 403, 423, 429 y red con mensajes en `es-419` sin reintentos agresivos ni exposición de secretos.

#### Scenario: La UI de identidad conserva el contrato
- **DADO** que el usuario abre la superficie adulta
- **CUANDO** se muestran sus acciones y el enlace de familias
- **ENTONCES** el juego invitado sigue disponible, el perfil adulto se selecciona explícitamente y el enlace conserva exactamente `https://pilopia.com/familias/`

#### Scenario: Se muestran errores de acceso sin reintento agresivo
- **DADO** una respuesta sintética 401, 403, 423, 429 o un fallo de red
- **CUANDO** la UI procesa el estado
- **ENTONCES** muestra un mensaje español apropiado, limpia o conserva la sesión según el contrato, ofrece juego local cuando corresponde y no inicia reintentos indefinidos

### Requirement: La cobertura española conserva responsive y accesibilidad

Las vistas `es-419` SHALL conservar foco visible, nombres accesibles, navegación por teclado y controles táctiles, sin recortes ni overflow horizontal en 360 px, tablet o escritorio. El texto SHALL permanecer disponible cuando falle voz, PWA, fuente o almacenamiento.

#### Scenario: Se valida el recorrido en tres tamaños
- **DADO** un perfil sintético que recorre bienvenida, actividad, ayuda, reto, recompensa, ajustes y cierre
- **CUANDO** se observa en móvil de 360 px, tablet y escritorio
- **ENTONCES** no hay texto recortado, overflow horizontal, pérdida de foco ni control principal inaccesible

#### Scenario: Fallback textual mantiene la experiencia
- **DADO** que falta un clip, falla la fuente, no hay almacenamiento o la PWA no puede instalarse
- **CUANDO** se muestra la vista en español
- **ENTONCES** el texto y la interacción siguen disponibles, se informa el estado de forma comprensible y el juego no queda bloqueado

### Requirement: QA de cobertura usa límites locales y FIFO

La validación SHALL usar mocks, fixtures de contrato, datos sintéticos y red externa bloqueada. SHALL respetar que #59 precede a #62, conservar #53 tal cual, no reabrir #11, no exigir diccionarios futuros, no acceder a la API pública en pruebas y no desplegar.

#### Scenario: Se comprueba el orden y los límites
- **DADO** el Change de diccionario posterior a #59
- **CUANDO** se revisan sus artefactos y pruebas
- **ENTONCES** se evidencia el orden `#53 → #58 → #59 → #62 → #67 → #68`, se validan locales activos y fixtures restantes, y no se modifican infraestructura, workflows, API, otros repositorios ni mini me
