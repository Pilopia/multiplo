# Spec Delta

## MODIFIED Requirements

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

## ADDED Requirements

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

El footer SHALL reutilizar exactamente el SVG canónico proporcionado por el Request #20 como `assets/icons/pilopia-logo-dark.svg`, servido desde el paquete local y con texto alternativo accesible `Pilopia`. No SHALL solicitar el logo al portal, generar una marca alternativa, cambiar el logo propio de Múltiplo o introducir recursos externos.

#### Scenario: Verificar el recurso local canónico
- **GIVEN** el footer corporativo se renderiza
- **WHEN** se inspecciona la marca
- **THEN** el recurso usado es `assets/icons/pilopia-logo-dark.svg`, su contenido coincide exactamente con el SVG aprobado y no hay solicitud de red para obtenerlo

#### Scenario: Conservar la identidad del juego
- **GIVEN** se muestra el logo corporativo en una superficie autorizada
- **WHEN** el jugador recorre el resto de la aplicación
- **THEN** se conserva el logo propio de Múltiplo y Fola, junto con sus colores, audio, reglas y rutas existentes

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
