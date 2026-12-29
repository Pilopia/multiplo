# wheel-world-correction Specification

## Purpose

TBD - created by archiving change fix-bienvenida. Update Purpose after archive.

## Requirements

### Requirement: Consignas infantiles compartidas

Ruedas SHALL reutilizar el marco, la presentación de consignas y la jerarquía de acciones de Manzana, sin cambiar el tema de cada escena.

#### Scenario: Explicar un reparto y mostrar su igualdad
- **GIVEN** el jugador completó un reparto
- **WHEN** pulsa Continuar
- **THEN** ve y oye qué representa el reparto antes del conteo automático
- **AND** puede tocar la explicación para repetirla sin volver a colocar piezas
- **AND** después de completar ambos repartos la igualdad se muestra y se dice explícitamente; dos por dos no repite la agrupación

### Requirement: Corregir errores en la misma partida

La validación de un reparto incorrecto SHALL mantener las piezas para corregirlo.

#### Scenario: Pan sobrante en una caja
- **GIVEN** el jugador colocó tres panes en una caja y siguió llenando las demás
- **WHEN** intenta continuar y retira un pan de la primera caja
- **THEN** solo se modifica esa caja y puede corregir y continuar sin reiniciar la partida

#### Scenario: Error en un reparto de Mundo Manzana
- **GIVEN** un reparto incorrecto
- **WHEN** se rechaza el reparto o se suelta una pieza fuera de destino
- **THEN** puede corregir y terminar la ronda sin recargar ni perder el reparto
