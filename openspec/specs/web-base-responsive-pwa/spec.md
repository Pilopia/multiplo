# web-base-responsive-pwa Specification

## Purpose

Define the responsive, visual and installable web foundation that lets a child reach Múltiplo on common screen sizes with clear base views, approved identity and graceful browser fallbacks.

## Requirements

### Requirement: Base views expose the approved MVP structure

The web experience SHALL expose an understandable static skeleton for inicio/niveles, aprende, juego and fin de ronda, with Spanish labels and primary controls visible even though the learning and scoring logic belongs to later changes. Before the player starts the guided flow, Inicio SHALL show the approved star, the Múltiplo name, `Jugar gratis` or `Continuar` as the primary child action, and one explicit adult entry labeled `Opciones para adultos`; choosing the adult entry SHALL open one separate access surface with explicit adult Google, child credential, child recovery, account and synchronization options. The level grid SHALL remain hidden until the welcome flow is continued or completes. Identity SHALL not be a prerequisite for the game. Mundo 1 MAY offer the optional interactive grouping practice as an approved reachable surface within the learning flow; that practice SHALL NOT replace, duplicate or add a fifth base view, and returning from it SHALL return to an approved base view without entering the evaluable round implicitly. Adult controls SHALL not be rendered as controls mixed into the child game surface.

#### Scenario: Render the four base views
- **GIVEN** a user opens the Múltiplo web experience before game logic is integrated
- **WHEN** the base experience is rendered and the user follows its primary navigation actions
- **THEN** the user can reach the inicio/niveles, aprende, juego and fin de ronda skeletons without encountering an unapproved additional screen

#### Scenario: Reveal levels after the welcome
- **GIVEN** the player has started the welcome from Jugar
- **WHEN** the player continues before the welcome clip ends or the welcome finishes normally
- **THEN** the selection of levels becomes visible exactly once and the player can choose an available table

#### Scenario: Start an available level
- **GIVEN** the level selection is visible and a table is available
- **WHEN** the player chooses that table
- **THEN** the corresponding partida starts, while blocked tables remain unavailable

#### Scenario: Reach and leave optional grouping practice
- **GIVEN** the player is in Mundo 1 and chooses the optional practice entry
- **WHEN** the practice surface is opened, then the player abandons or finishes the exploration and returns
- **THEN** the player can build the practice without entering an evaluable question, and navigation returns to an approved base view without creating a fifth base view or changing the round state

#### Scenario: La acción infantil es principal en móvil
- **GIVEN** un invitado abre Inicio en un viewport de 360 px
- **WHEN** observa las acciones disponibles y pulsa `Jugar gratis` o `Continuar`
- **THEN** la acción infantil es la principal, abre el juego sin cuenta ni interacción adulta y no presenta controles adultos mezclados con la superficie del juego

#### Scenario: La entrada adulta es separada y recuperable
- **GIVEN** un adulto abre `Opciones para adultos` desde Inicio
- **WHEN** vuelve mediante teclado o el control de retorno
- **THEN** regresa a Inicio con foco visible en `Opciones para adultos`, mientras la superficie infantil conserva únicamente su acción de juego

### Requirement: Invite the initial Jugar gesture without forcing motion

The initial Jugar action SHALL have a subtle visual invitation that does not obstruct or delay its use. The invitation SHALL be reduced or disabled when the system preference is `prefers-reduced-motion: reduce`; the same preference SHALL reduce or disable the ordinary-correct-answer animation without removing its textual or non-color feedback.

#### Scenario: Show a discreet invitation
- **GIVEN** the player is on the simplified Inicio
- **WHEN** the player observes the Jugar button
- **THEN** the button has a subtle, non-blocking invitation animation and remains immediately usable by touch or click

#### Scenario: Respect reduced motion
- **GIVEN** the system reports `prefers-reduced-motion: reduce`
- **WHEN** the simplified Inicio is rendered
- **THEN** the Jugar invitation is reduced or disabled and no essential state or action depends on animation

#### Scenario: Respect reduced motion on an ordinary success
- **GIVEN** the system reports `prefers-reduced-motion: reduce`
- **WHEN** the player answers correctly
- **THEN** the success animation is reduced or disabled, feedback text remains immediate and the success is communicated by more than color alone

### Requirement: Base views are responsive and usable by touch or click

La interfaz SHALL mostrar tablas, Aprende, preguntas, pistas y cierre en móvil de 360–412 px, tablet y computador, con números y agrupaciones legibles, controles táctiles accesibles y sin desbordamiento horizontal. Los aciertos SHALL conservar feedback textual y visual accesible, incluso si la animación se reduce. La aplicación SHALL continuar siendo web estática/PWA progresiva sin introducir backend ni dependencias pesadas.

#### Scenario: Grupos grandes en móvil
- **GIVEN** se presenta o se solicita pista para `10×10` en 360–412 px
- **WHEN** se renderiza la actividad
- **THEN** las agrupaciones y el total son visibles sin scroll horizontal ni íconos ilegibles

#### Scenario: Flujo completo responsive
- **GIVEN** el jugador usa móvil, tablet o computador
- **WHEN** completa Aprende, pregunta, pista y cierre
- **THEN** todos los controles esenciales son accesibles mediante toque/clic y no hay overflow horizontal

#### Scenario: Feedback de acierto no depende solo del color
- **GIVEN** el jugador responde correctamente
- **WHEN** se actualiza la vista de la pregunta
- **THEN** aparece una señal textual y/o semántica además del color, la estrella puede animarse brevemente y Continuar permanece accesible

#### Scenario: Render without horizontal scrolling
- **GIVEN** a base view is opened at a supported mobile, tablet or desktop viewport
- **WHEN** the viewport width or orientation changes
- **THEN** the content fits the viewport, no horizontal scrollbar or clipped primary control appears, and the main actions remain usable with touch or click

### Requirement: Apply the approved visual identity with font fallback

The experience SHALL use the palette and visual guidance from `docs/ASSETS.md`, Nunito for reading text and numbers, Baloo 2 for titles, and a system sans-serif fallback whenever a webfont is unavailable.

#### Scenario: Show the identity when fonts are available
- **GIVEN** the approved font resources can be loaded
- **WHEN** a base view renders its title, instructional text, numbers and controls
- **THEN** titles use Baloo 2, reading text and numbers use Nunito, and the approved Múltiplo palette and large friendly controls are visible

#### Scenario: Remain legible when webfonts fail
- **GIVEN** one or both webfonts cannot be downloaded
- **WHEN** a base view renders
- **THEN** the browser uses the system fallback, text and numbers remain legible, and the view remains usable without an error state blocking the experience

### Requirement: Display levels 1 through 4 with safe locked state

The inicio/niveles view SHALL display exactly the four MVP levels, with level 1 available as the initial entry and levels 2–4 visibly locked until a later progress integration supplies their unlock state. The static base SHALL not claim that progress or scoring has already been implemented.

#### Scenario: Show the initial level state
- **GIVEN** no progress integration is present
- **WHEN** the inicio/niveles view loads
- **THEN** levels 1, 2, 3 and 4 are shown, level 1 is the available starting level, and levels 2–4 are visibly and accessibly marked as locked

### Requirement: Provide progressive PWA installation metadata

The web experience SHALL provide a valid manifest and an install icon derived from the approved star asset, with the minimum metadata needed for a supporting browser to offer adding the application to the home screen. A browser that does not support installation SHALL still be able to open and use the web experience normally.

#### Scenario: Install where the browser supports PWA
- **GIVEN** the experience is served in a browser and environment that supports PWA installation
- **WHEN** the user chooses to install or add Múltiplo to the home screen
- **THEN** the browser has the manifest and star-derived icon metadata needed to create the access, and the installed entry can open the web experience

#### Scenario: Continue as a normal web page without PWA support
- **GIVEN** the browser does not support installation or cannot complete it
- **WHEN** the user opens Múltiplo
- **THEN** the base web experience remains available without requiring an installation prompt or native application

### Requirement: Reuse approved assets and keep the foundation lightweight

The base experience SHALL reference the versioned mascot, reward-star and palette assets described in `docs/ASSETS.md`, and SHALL NOT require a backend, login, personal data, analytics, advertising, heavy framework, native app or unapproved user/settings screen. The approved language selector MAY be exposed in the header and settings surface, provided it remains part of the responsive PWA and does not block the guest game.

#### Scenario: Render with repository assets and no service dependency
- **GIVEN** the versioned assets are available in the repository
- **WHEN** the base identity and views are rendered
- **THEN** the experience can load its approved visual resources from the web application package and does not require a server API, account or third-party runtime service

#### Scenario: Keep the selector within the lightweight foundation
- **GIVEN** a user opens the header or settings surface
- **WHEN** the language selector is displayed
- **THEN** it uses the existing responsive web foundation, does not add a backend or heavy framework, and `Jugar gratis` remains available without identity

### Requirement: Mostrar la atribución aprobada en el footer existente

El pie de página existente de Múltiplo SHALL conservar su contenido informativo y SHALL mostrar como contenido semántico del mismo footer las frases exactas `Desarrollado por Pilopia` y `Juegos hechos con cariño`. La marca SHALL aparecer únicamente como `Pilopia`; la atribución SHALL tener jerarquía secundaria, contraste legible y ningún movimiento, control o enlace externo. El lema institucional de referencia `Descubrir. Pensar. Compartir.` SHALL conservarse cuando forme parte del contenido de identidad aprobado, sin sustituir las dos frases de atribución ni exigir que aparezca también en la pantalla del juego.

#### Scenario: Mostrar las frases exactas en cualquier vista
- **GIVEN** cualquier vista de Múltiplo muestra el footer existente con clase `app-footer`
- **WHEN** el pie de página queda visible
- **THEN** el contenido semántico del footer incluye exactamente `Desarrollado por Pilopia` y `Juegos hechos con cariño`, con la marca escrita en singular

#### Scenario: Conservar el contenido informativo y el lema de identidad
- **GIVEN** el footer contiene información sobre el carácter educativo o privacidad de Múltiplo y la identidad documentada conserva el lema `Descubrir. Pensar. Compartir.`
- **WHEN** se incorpora la atribución
- **THEN** no se elimina ni se cambia innecesariamente el texto informativo existente, el lema no se sustituye por la firma emocional y no es obligatorio repetir el lema en la pantalla del juego

#### Scenario: Reutilizar el footer sin crear una superficie adicional
- **GIVEN** `index.html` ya contiene un footer `app-footer`
- **WHEN** se muestra la atribución
- **THEN** se reutiliza ese footer y no aparece otra pantalla, modal, overlay, splash, banner ni superficie equivalente para el crédito

#### Scenario: Presentar la atribución con jerarquía secundaria
- **GIVEN** el footer y sus estilos existentes están disponibles
- **WHEN** se renderiza la atribución
- **THEN** el crédito aparece debajo o en una línea secundaria discreta, con estilo sobrio subordinado al logo y al contenido de Múltiplo, sin dependencias, fuentes externas, imágenes, logotipos inventados ni recursos visuales nuevos

#### Scenario: Mantener legibilidad responsive
- **GIVEN** el footer se observa en un móvil pequeño, tablet o escritorio
- **WHEN** se renderiza la atribución
- **THEN** las dos frases son visibles y legibles, no cubren controles, no se superponen con botones, no se cortan horizontalmente y no impiden desplazarse o interactuar con el juego

#### Scenario: Exponer texto accesible sin controles ni movimiento
- **GIVEN** un lector de pantalla llega al pie de página
- **WHEN** encuentra la atribución
- **THEN** la anuncia como texto semántico legible del footer, sin controles innecesarios, con contraste legible y sin animación

#### Scenario: Rechazar variantes y metadatos de marca no aprobados
- **GIVEN** se inspecciona el texto renderizado de Múltiplo
- **WHEN** se revisa la atribución
- **THEN** no aparece la marca anterior ni sus variantes, enlace externo, dominio inventado, red social, copyright automático ni marca registrada `®`/`™`

#### Scenario: Conservar el funcionamiento general
- **GIVEN** el jugador recorre inicio, aprende, juego y fin
- **WHEN** existe la atribución en el footer
- **THEN** no cambian la navegación, el foco de teclado, el audio, la progresión, las rutas, la PWA, las métricas ni el motor del juego

#### Scenario: Mostrar el footer corporativo solo en superficies autorizadas
- **GIVEN** el usuario está en Inicio, niveles o fin de ronda
- **WHEN** se renderiza la superficie
- **THEN** aparece un footer corporativo compacto con fondo `#1E1B18`, logo Pilopia en contraste, la firma exacta `Juegos hechos con cariño.`, la propiedad y el crédito separados

#### Scenario: Ocultar el footer durante aprendizaje y partida
- **GIVEN** el usuario está en Aprende o en Juego activo
- **WHEN** se renderiza la pantalla
- **THEN** no aparece el footer corporativo, no se ocultan controles y no se añade espacio o CTA de apoyo al flujo de respuesta

#### Scenario: Exponer propiedad, crédito y año local separados
- **GIVEN** un footer corporativo está visible
- **WHEN** se inspecciona su propiedad y crédito
- **THEN** se muestra `© {año calendario local} Pilopia. Todos los derechos reservados.` y `Desarrollado por Silverio Bernal` como contenidos separados, y el crédito enlaza exactamente a `https://www.silverman.pro/`

### Requirement: Ofrecer navegación institucional exacta y voluntaria

Un footer corporativo visible SHALL ofrecer enlaces normales, voluntarios y exactos a `https://pilopia.com/`, `https://pilopia.com/apoyanos/`, `https://pilopia.com/privacidad/` y `https://pilopia.com/terminos/`, con el texto `Colabora con Pilopia` para el enlace dirigido a padres y adultos. El juego SHALL no abrir automáticamente esos destinos, cargar recursos externos, realizar solicitudes a esos sitios ni integrar pagos, publicidad, registro o donaciones como consecuencia del footer.

#### Scenario: Renderizar los enlaces institucionales exactos
- **GIVEN** un footer corporativo está visible
- **WHEN** el usuario inspecciona sus enlaces
- **THEN** encuentra el inicio, `Colabora con Pilopia`, privacidad y términos con los cuatro `href` exactos autorizados

#### Scenario: Navegar solo tras una activación voluntaria
- **GIVEN** el usuario interactúa con un enlace del footer
- **WHEN** la página se renderiza o el usuario activa el enlace
- **THEN** no se abre ningún destino público automáticamente y el enlace conserva una navegación normal sin callback, petición API o integración de terceros

#### Scenario: Mantener foco y contraste en enlaces
- **GIVEN** el usuario navega el footer mediante teclado en modo claro u oscuro
- **WHEN** un enlace recibe foco
- **THEN** el foco es visible, el texto y el logo mantienen contraste legible y el layout sigue siendo usable sin overflow horizontal

### Requirement: Reutilizar el logo Pilopia local canónico

El footer SHALL reutilizar exactamente el SVG oficial del footer de Pilopia como `assets/icons/pilopia-logo-dark.svg`, servido desde el paquete local y con texto alternativo accesible `Pilopia`. Los bytes servidos SHALL coincidir exactamente, sin modificación, con el SVG oficial de `public/assets/brand/pilopia-logo-dark.svg` fijado a la revisión del portal `ddaa7e73e893e65a28759b380166adc68dd5b796` (blob Git `aadcb04d72b69449660b60fab32ce7e45e5ed8ee`, `viewBox="0 0 204 56"`). No SHALL solicitar el logo al portal ni a ningún host remoto en tiempo de juego, generar una marca alternativa, sustituirlo por el favicon, el logo de la cabecera, una captura o una edición de colores, cambiar el logo propio de Múltiplo o introducir recursos externos.

#### Scenario: Verificar el recurso local canónico
- **GIVEN** el footer corporativo se renderiza
- **WHEN** se inspecciona la marca
- **THEN** el recurso usado es `assets/icons/pilopia-logo-dark.svg`, su contenido coincide exactamente con el SVG aprobado y no hay solicitud de red para obtenerlo

#### Scenario: Conservar la identidad del juego
- **GIVEN** se muestra el logo corporativo en una superficie autorizada
- **WHEN** el jugador recorre el resto de la aplicación
- **THEN** se conserva el logo propio de Múltiplo y Fola, junto con sus colores, audio, reglas y rutas existentes

#### Scenario: La copia local es byte a byte el SVG oficial del footer
- **GIVEN** el footer corporativo se renderiza en Inicio con el recurso de marca local
- **WHEN** se comparan los bytes servidos de `assets/icons/pilopia-logo-dark.svg` con el SVG oficial del footer de Pilopia fijado a la revisión `ddaa7e73e893e65a28759b380166adc68dd5b796`
- **THEN** coinciden exactamente con el blob Git `aadcb04d72b69449660b60fab32ce7e45e5ed8ee`, el archivo declara `viewBox="0 0 204 56"` y no fue modificado, minificado, recoloreado ni regenerado

#### Scenario: El logo se sirve desde el propio juego
- **GIVEN** Inicio se abre en un navegador con la red externa bloqueada
- **WHEN** se muestra el footer y se inspeccionan las solicitudes de red
- **THEN** la imagen se sirve desde el propio juego, no se solicita el logo a `pilopia.com` ni a ningún otro host remoto en tiempo de juego y el footer se renderiza igual sin conectividad externa

#### Scenario: Nombre accesible y rechazo de fuentes no autorizadas
- **GIVEN** el footer corporativo se renderiza
- **WHEN** se inspecciona la imagen de marca
- **THEN** su nombre accesible es `Pilopia` y la marca no proviene del favicon, del logo de la cabecera, de una captura, de un SVG generado, de una edición de colores ni de un enlace remoto en tiempo de juego

### Requirement: Conservar la proporción oficial del logo sin alterar el resto del footer

El footer SHALL renderizar el SVG oficial del footer de Pilopia con su proporción intrínseca `204:56`, sin recorte ni deformación, conservando `height: auto`. Cuando la proporción oficial difiera de las dimensiones intrínsecas declaradas de esa imagen, SHALL ajustarse únicamente esas dimensiones intrínsecas de la imagen del footer. Logo y texto SHALL leerse sin recorte, deformación ni desplazamiento horizontal a 360 px y 1280 px, y los enlaces, textos y orden del resto del footer SHALL permanecer sin cambios.

#### Scenario: Proporción oficial sin deformación
- **GIVEN** el footer se renderiza con el SVG oficial servido localmente
- **WHEN** se inspecciona la caja renderizada de la imagen frente a su proporción intrínseca `204:56`
- **THEN** la imagen conserva esa proporción, no se recorta ni se deforma y `height: auto` permanece vigente

#### Scenario: Footer legible a 360 px
- **GIVEN** un navegador con viewport de 360 px de ancho
- **WHEN** se inspecciona el footer de Inicio
- **THEN** logo y texto se leen sin recorte, deformación ni desplazamiento horizontal y ninguna acción principal queda cortada

#### Scenario: Footer legible a 1280 px
- **GIVEN** un navegador con viewport de 1280 px de ancho
- **WHEN** se inspecciona el footer de Inicio
- **THEN** logo y texto se leen sin recorte, deformación ni desplazamiento horizontal y el footer conserva su layout compacto

#### Scenario: El resto del footer no cambia
- **GIVEN** el footer corporativo existente con su firma, atribución, propiedad, crédito y navegación
- **WHEN** se sustituye el recurso de marca por el SVG oficial del footer de Pilopia
- **THEN** los enlaces, textos y orden del resto del footer permanecen idénticos y solo cambia la imagen de marca y, si procede, sus dimensiones intrínsecas

### Requirement: Mantener el footer responsive sin interferir con la partida

El footer corporativo SHALL adaptarse a 360×800, 768×1024 y 1280×800, permitir wrapping natural y conservar legibilidad, foco visible y ausencia de scroll horizontal. Durante una partida activa SHALL permanecer fuera del flujo de controles y no SHALL superponerse, ocultar controles ni introducir scroll adicional.

#### Scenario: Verificar las tres superficies responsive
- **GIVEN** se abre Inicio, niveles o fin de ronda en 360×800, 768×1024 y 1280×800
- **WHEN** el footer se renderiza y se navega por teclado
- **THEN** el contenido es legible, el foco es visible, los enlaces se pueden activar, no hay overflow horizontal y ninguna acción principal queda cortada

#### Scenario: Verificar ausencia durante una partida estrecha
- **GIVEN** existe una partida activa en una pantalla de 360×800
- **WHEN** se renderiza y se juega una pregunta
- **THEN** el footer y cualquier CTA de apoyo están ausentes, los controles conservan su espacio y no aparece scroll horizontal ni superposición

### Requirement: Las opciones conservan layout, foco y área táctil sin altavoz individual

La vista Juego SHALL conservar las dimensiones táctiles, espaciado, alineación, contraste, legibilidad y foco visible de `.btn-option` después de retirar el altavoz individual. Las tres opciones SHALL permanecer utilizables en móvil estrecho, tablet y escritorio, sin texto recortado, superposición ni desbordamiento horizontal.

#### Scenario: Retiro limitado del CSS obsoleto
- **GIVEN** existen reglas específicas para `.btn-option-listen` y su foco
- **WHEN** se elimina el control individual
- **THEN** se retiran solo esas reglas huérfanas y se conservan las reglas de layout, estado, foco y tamaño de `.btn-option`

#### Scenario: Responsive y foco visible
- **GIVEN** el niño visualiza una pregunta en móvil, tablet o escritorio y navega con teclado
- **WHEN** recorre y activa las tres alternativas
- **THEN** las áreas táctiles siguen siendo suficientes, cada botón recibe foco visible, Tab/Enter/Espacio funcionan y ningún texto se recorta o superpone
### Requirement: Inicio comunica preparación y habilita una sola intención de entrada

Inicio SHALL renderizar un estado de preparación localizado antes de habilitar `Jugar gratis` o `Nueva aventura`. Mientras la aplicación prepara sus manejadores y locale efectivo, el estado SHALL explicar la espera sin exponer un control accionable que no funcione. Una sola activación válida recibida cuando el control ya está habilitado, o una única intención encolada durante la preparación si la implementación lo permite, SHALL producir como máximo una entrada al recorrido.

#### Scenario: JavaScript demorado no ofrece un botón mudo
- **DADO** una visita con locale guardado `es-419`, `pt-BR` o `en-US` y una demora controlada de 2,4 segundos al cargar la aplicación
- **CUANDO** el niño observa Inicio y pulsa durante la preparación
- **ENTONCES** ve un estado localizado de preparación y no se inicia una transición parcial ni se pierde una activación habilitada posteriormente

#### Scenario: La primera activación habilitada entra una sola vez
- **DADO** Inicio está listo y se muestra `Jugar gratis` o `Nueva aventura`
- **CUANDO** el niño activa el control una vez, incluso si el evento de puntero produce más de una señal equivalente
- **ENTONCES** se abre una sola bienvenida y no se crean transiciones duplicadas ni una pantalla intermedia vacía

### Requirement: Las entradas infantiles conservan invitado y llegan a una actividad real

Las rutas `Jugar gratis` y `Nueva aventura` SHALL conservar el acceso invitado sin identidad obligatoria y SHALL llevar la continuación de bienvenida hasta la primera actividad interactiva del plan vigente, con consigna y controles visibles. Este delta SHALL NOT cambiar la actividad asignada ni sus reglas de respuesta.

#### Scenario: Jugar gratis llega al primer ejercicio
- **DADO** un niño invitado que entra por `Jugar gratis` en un viewport táctil
- **CUANDO** la bienvenida está activa y pulsa `Continuar` una vez
- **ENTONCES** aparece la primera actividad interactiva con su consigna y controles operables, no solo un cambio de pantalla

#### Scenario: Nueva aventura llega al primer ejercicio
- **DADO** un niño invitado que entra por `Nueva aventura` con la aplicación cargada
- **CUANDO** pulsa `Continuar` una vez
- **ENTONCES** observa la misma primera actividad que asigna el plan vigente y `Continuar` no ejecuta un segundo avance
