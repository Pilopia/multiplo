# Spec Delta

## ADDED Requirements

### Requirement: Narra el feedback contextual con fallback textual

La guía de Fola SHALL disponer de una narración breve para la retroalimentación contextual y el cambio de estrategia cuando exista un clip autorizado, y SHALL mostrar siempre un texto equivalente. La reproducción SHALL ser opcional, cancelable y no bloqueante.

#### Scenario: Voz y texto disponibles
- **GIVEN** el dispositivo permite reproducir el clip autorizado
- **WHEN** aparece el feedback del primer error o «Otra forma»
- **THEN** se conserva el texto visible y Fola puede narrar la explicación sin elogios vacíos, etiquetas de capacidad, castigos ni presión por velocidad

#### Scenario: Audio no disponible
- **GIVEN** el audio falla, está silenciado o no existe un clip específico
- **WHEN** se muestra la retroalimentación
- **THEN** el texto de respaldo conserva la explicación, los controles permanecen utilizables y no se solicita una dependencia externa ni se bloquea la ronda
