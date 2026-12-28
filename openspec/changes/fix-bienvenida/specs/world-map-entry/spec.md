## ADDED Requirements

### Requirement: Entrada infantil de una sola acción

La portada SHALL presentar una estrella animada y un único botón de reproducción de tamaño visual semejante. La portada SHALL NOT mostrar el saludo, mensajes de disponibilidad, ni accesos antiguos o de adultos. La portada SHALL conservar el encabezado y el pie de página existentes. La animación SHALL respetar la preferencia de reducir movimiento.

#### Scenario: Apertura en un móvil

- **WHEN** una persona abre el juego en una pantalla de 360 × 740 píxeles
- **THEN** puede ver la estrella y el botón de reproducción sin desplazarse, y puede acceder al encabezado y al pie de página
- **AND** puede activar el botón por toque o teclado cuando el juego está listo

### Requirement: Acceso directo al mapa

La acción de reproducción SHALL abrir directamente el mapa, sin saludo sonoro, espera por el audio ni confirmación intermedia. Mundo Manzana SHALL ser el primer mundo y abrir su aventura existente sin reiniciar una partida activa.

#### Scenario: Entrar a Mundo Manzana

- **GIVEN** la portada está visible y el botón habilitado
- **WHEN** la persona activa reproducción
- **THEN** ve el mapa sin que todavía se inicie una partida
- **AND** al activar Mundo Manzana entra a su aventura
- **AND** salir durante la aventura permite retomar desde el mapa
