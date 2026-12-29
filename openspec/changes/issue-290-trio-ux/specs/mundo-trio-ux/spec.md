## ADDED Requirements

### Requirement: Trío permite arrastrar sin ocultar el destino
La interacción de arrastre MUST conservar el fantasma dentro de las dimensiones de la interacción compartida, dejando visible el destino; no modifica la lógica de reparto, zoom global o desplazamiento.

#### Scenario: Gesto táctil y lápiz
- **Given** Trío abierto a 320–460 px con una pieza disponible
- **When** se arrastra por toque o lápiz hacia un grupo
- **Then** el clon mantiene 33 × 33 px y deja visible y alcanzable el destino; soltar añade una pieza exactamente una vez.

#### Scenario: Cancelar, desplazar y utilizar ratón
- **Given** un reparto parcial
- **When** se cancela o desplaza normalmente la página
- **Then** se conserva el reparto sin recarga; el arrastre nativo de ratón y el toque alternativo siguen disponibles.

### Requirement: Trío alterna celebraciones positivas existentes
Cada acierto en pregunta MUST elegir la siguiente variante aprobada, con texto y sonido correspondientes al idioma, y decoración compartida no bloqueante. No se pierde la celebración después de un error. La elección no cambia por redibujar, tocar la consigna o apagar el sonido.

#### Scenario: Aciertos consecutivos y reintento
- **Given** un recorrido en ES, EN o PT
- **When** se aciertan preguntas consecutivas, incluyendo un intento incorrecto previo a un acierto
- **Then** la locución, el texto positivo y la decoración alternan sin repetición inmediata; los efectos particulares del mundo y la progresión siguen intactos.

#### Scenario: Repetición de locución y ausencia de sonido
- **Given** un acierto en pantalla
- **When** se toca la frase positiva para repetirla
- **Then** se usa la misma toma y no se avanza ni se consume una variante; con sonido apagado no se inicia audio y sigue habiendo texto y decoración, respetando movimiento reducido.

### Requirement: El nombre de Trío no duplica visualmente la cabecera
La vista de juego MUST mantener nombre accesible y la identidad del mundo sin mostrar el rótulo repetido superior.

#### Scenario: Entrada desde el mapa
- **Given** el mapa de mundos en cualquier idioma
- **When** se abre Trío en móvil o escritorio
- **Then** el nombre sigue en el mapa y en el árbol de accesibilidad de la vista, pero no ocupa espacio visible en el área de juego; no se altera el encabezado común ni Manzana/Ruedas.
