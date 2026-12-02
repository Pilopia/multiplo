# game-page-seo Specification

## Purpose
Describir el contenido estático que permite a buscadores y tecnologías asistivas identificar y navegar la página pública de Múltiplo.

## Requirements

### Requirement: Múltiplo expone metadatos indexables en el HTML estático
La página SHALL declarar title, description, canonical HTTPS `https://pilopia.com/multiplo/`, robots index/follow, etiquetas Open Graph/Twitter y datos estructurados de videojuego coherentes con contenido visible.

#### Scenario: Metadatos de Múltiplo
- **WHEN** se inspecciona `dist/pages/index.html` sin JavaScript
- **THEN** existe exactamente un title, description y canonical correctos, y el JSON-LD se parsea como VideoGame.

### Requirement: La identidad del juego es rastreable sin JavaScript
El HTML inicial SHALL incluir nombre, resumen, navegación semántica y enlace a Pilopia sin alterar el montaje del juego.

#### Scenario: Juego sin runtime
- **WHEN** el documento se lee sin ejecutar scripts
- **THEN** el nombre Múltiplo, una descripción y enlace a `https://pilopia.com/juegos/multiplo/` están presentes.

### Requirement: La acción principal conserva contraste accesible
El CTA de inicio SHALL mantener una relación de contraste mínima de 3:1 para su texto grande y en negrita, sin alterar la paleta global.

#### Scenario: Contraste del CTA
- **WHEN** Lighthouse analiza la vista inicial móvil
- **THEN** el texto de «¡Jugar!» cumple el contraste de texto grande WCAG.
