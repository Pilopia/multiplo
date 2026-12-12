# accessory-layer-composition Specification

## Purpose

Define the local, responsive visual composition of the five accessories already unlocked by the achievement engine, preserving Fola's expression and the guest game's lightweight boundaries without introducing a wardrobe surface.

## Requirements

### Requirement: Expone el catálogo gráfico autorizado con IDs estables

El sistema SHALL resolver exactamente los cinco accesorios autorizados —gafas, sombrero, zapatos, capa y armadura/traje— mediante los IDs estables entregados por `persistent-achievements-rewards`. Cada accesorio SHALL declarar un slot, sus anclas por estado visual existente y un recurso gráfico local compatible con Múltiplo; no SHALL crear personajes ni recursos de otro repositorio.

#### Scenario: Catálogo local de cinco accesorios

- **DADO** el catálogo de recompensas persistentes de #72 con sus cinco IDs de accesorio
- **CUANDO** se solicita el catálogo gráfico para componer la mascota
- **ENTONCES** se devuelven exactamente gafas, sombrero, zapatos, capa y armadura/traje, cada uno con su ID, slot, anclas y recurso local, sin depender de red externa

#### Scenario: Recurso ausente o incompatible

- **DADO** un accesorio cuyo recurso local falta, está corrupto o no declara compatibilidad con el estado visual solicitado
- **CUANDO** se prepara su composición
- **ENTONCES** el accesorio se omite de forma segura, la mascota conserva su estado base y el juego no crea un sustituto ficticio ni se bloquea

### Requirement: Compone cada accesorio sobre estados visuales existentes

El compositor SHALL aplicar cada accesorio en los estados visuales existentes de Fola usando su slot y anclas declarados. La composición SHALL conservar la expresión, las proporciones, el contorno esencial y la legibilidad de la mascota en móvil, tablet y escritorio, sin deformar ni reemplazar la mascota.

#### Scenario: Renderizado responsive de cada accesorio

- **DADO** cada uno de los cinco accesorios desbloqueados
- **CUANDO** se renderiza sobre cada estado visual existente en viewports móvil, tablet y escritorio
- **ENTONCES** el accesorio queda alineado a sus anclas, la expresión y el contorno de Fola siguen legibles y no aparece desbordamiento horizontal ni recorte del control principal

#### Scenario: Conservación del estado base

- **DADO** un estado visual de Fola con su expresión y pose existentes
- **CUANDO** se compone cualquier accesorio autorizado
- **ENTONCES** se conserva la pose y la expresión del estado base, y el accesorio solo añade su capa dentro del slot autorizado

### Requirement: Respeta slots y anclas al combinar accesorios compatibles

El sistema SHALL permitir combinar accesorios compatibles en una misma composición, SHALL resolver el orden de capas de forma determinista y SHALL impedir que una capa invada un slot incompatible o deforme la mascota. Las combinaciones incompatibles SHALL conservar la última composición válida.

#### Scenario: Composición compatible de varias capas

- **DADO** gafas, sombrero, capa, zapatos y armadura/traje desbloqueados y compatibles con un estado visual
- **CUANDO** se solicitan juntos
- **ENTONCES** cada capa ocupa su slot y anclas, el orden de renderizado es determinista y la mascota permanece proporcionada y legible

#### Scenario: Combinación incompatible

- **DADO** dos accesorios cuyos slots o anclas son incompatibles en el estado visual actual
- **CUANDO** se intenta combinar la pareja
- **ENTONCES** se rechaza únicamente la combinación incompatible y se conserva la última composición válida sin deformar ni reiniciar la mascota

### Requirement: Rechaza accesorios bloqueados sin mutar el estado previo

El sistema SHALL permitir equipar o quitar libremente únicamente accesorios desbloqueados para el namespace de perfil activo. Una solicitud para equipar un accesorio bloqueado, desconocido o perteneciente a otro perfil SHALL rechazarse sin mutar la composición, los desbloqueos, las estrellas ni la evidencia educativa.

#### Scenario: Accesorio bloqueado

- **DADO** un perfil sintético con una composición válida y un accesorio todavía bloqueado
- **CUANDO** se solicita equipar el accesorio bloqueado
- **ENTONCES** la solicitud se rechaza, la composición anterior permanece visible y el estado de recompensas y progreso no cambia

#### Scenario: Aislamiento por perfil

- **DADO** dos perfiles con accesorios desbloqueados distintos
- **CUANDO** el perfil activo intenta equipar el accesorio exclusivo del otro perfil
- **ENTONCES** la solicitud se rechaza y ningún accesorio, logro, estrella o evidencia se copia entre namespaces

### Requirement: Mantiene el juego invitado y la frontera de producto

La composición SHALL ser opcional y SHALL exponer una pantalla o control accesible para equipar o quitar accesorios desbloqueados del perfil activo, sin convertirlo en una tienda ni en un paso obligatorio. No SHALL exigir una cuenta, una API, un backend propio, audio nuevo o una red externa. El juego invitado SHALL continuar funcionando aunque no haya accesorios desbloqueados o aunque el compositor no pueda persistir su estado visual.

#### Scenario: Juego sin vestuario

- **DADO** un niño invitado sin accesorios desbloqueados
- **CUANDO** inicia o continúa una actividad y atraviesa los estados visuales existentes
- **ENTONCES** juega sin que la ausencia de cosméticos bloquee el contenido educativo y sin que deba abrir el vestuario

#### Scenario: Validación local sin red

- **DADO** un servidor local con fixtures de accesorios y red externa bloqueada
- **CUANDO** se valida la composición y el rechazo de accesorios bloqueados
- **ENTONCES** las comprobaciones terminan usando únicamente recursos locales, mocks y datos sintéticos, sin llamadas a la API común, despliegue o navegación pública

#### Scenario: Equipa y quita con persistencia por perfil

- **DADO** un accesorio desbloqueado y un perfil activo
- **CUANDO** el jugador lo equipa, lo quita y recarga la aplicación
- **ENTONCES** el estado equipado se conserva para ese namespace, el desbloqueo no se pierde y otro perfil no lo hereda

#### Scenario: Continúa sin abrir el vestuario

- **DADO** una celebración de logro con un accesorio recién desbloqueado
- **CUANDO** el jugador elige continuar
- **ENTONCES** la actividad continúa sin abrir la superficie de vestuario ni cambiar el dominio pedagógico

### Requirement: Conserva fallback textual y accesibilidad visual

La composición SHALL mantener texto equivalente y controles accesibles cuando no exista audio o cuando el recurso gráfico no pueda cargarse. Ningún accesorio SHALL comunicar su estado únicamente por color, movimiento o sonido, y la interacción SHALL seguir siendo usable mediante toque, clic y teclado cuando el estado visual la exponga.

#### Scenario: Recurso gráfico o audio no disponible

- **DADO** un accesorio sin recurso cargable o un entorno con audio silenciado, ausente o fallido
- **CUANDO** se muestra el estado de recompensa o composición
- **ENTONCES** aparece la alternativa textual existente, la mascota y el juego siguen utilizables y no se produce, sintetiza ni transcribe audio nuevo

#### Scenario: Accesibilidad de estado equipado

- **DADO** un accesorio desbloqueado que puede equiparse en el estado visual actual
- **CUANDO** el jugador usa toque, clic o teclado para solicitarlo
- **ENTONCES** el estado equipado o rechazado queda expresado semánticamente además del aspecto visual y el control conserva un nombre accesible
