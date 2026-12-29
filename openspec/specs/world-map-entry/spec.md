# world-map-entry Specification

## Purpose

TBD - created by archiving change fix-bienvenida. Update Purpose after archive.

## Requirements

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

### Requirement: Controles mínimos en el recorrido infantil

El encabezado SHALL mostrar tres botones de idioma sin desplegable: Estados Unidos para `en-US`, España para `es-419` y Brasil para `pt-BR`. El idioma activo SHALL distinguirse visualmente y mediante `aria-pressed`. No se mostrará el interruptor de sonido; el juego inicia con sonido habilitado, sujeto a la interacción requerida por el navegador. El mapa SHALL NOT mostrar el acceso de adultos. El área adulta existente se conserva como entrada separada mediante `#adultos`.

#### Scenario: Cambiar idioma desde la portada

- **GIVEN** una persona visita la portada
- **WHEN** activa una de las tres banderas con toque o teclado
- **THEN** cambia el idioma sin iniciar una partida, el foco permanece en la misma bandera y se anuncia la selección
- **AND** el mapa no muestra un acceso para adultos ni un control de sonido
