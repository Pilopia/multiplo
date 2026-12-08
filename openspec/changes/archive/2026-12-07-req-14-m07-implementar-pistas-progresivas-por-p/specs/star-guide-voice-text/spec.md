# Spec Delta

## ADDED Requirements

### Requirement: La guía narra o repite pistas sin mutar su nivel

La guía SHALL ofrecer el texto de la pista mientras la voz Fola sea opcional. Repetir una narración SHALL reproducir el contenido visible sin incrementar el nivel, cambiar la pregunta, seleccionar una respuesta ni alterar la evaluación. Si el clip falta, falla, el audio está apagado o el almacenamiento falla, el texto y los visuales SHALL mantener la pista operativa.

#### Scenario: Repetir voz no consume otra pista
- **GIVEN** existe una pista visible para la pregunta actual
- **WHEN** el jugador pulsa Repetir
- **THEN** se vuelve a presentar la misma pista sin incrementar el nivel ni modificar intentos, estrellas o progreso

#### Scenario: Audio apagado conserva la ayuda
- **GIVEN** el sonido está apagado o la reproducción Fola no está disponible
- **WHEN** el jugador solicita una pista
- **THEN** se muestran el texto y los visuales equivalentes y el jugador puede continuar sin audio

#### Scenario: Fallo de almacenamiento no bloquea
- **GIVEN** falla el almacenamiento local al registrar el uso de una pista
- **WHEN** el jugador solicita ayuda
- **THEN** la pista se muestra mediante texto y visuales, sin requerir red, servicio externo ni abandonar la pregunta

### Requirement: La ayuda no introduce audio ni dependencias nuevas

Las pistas SHALL reutilizar los activos locales y la guía existente. El sistema SHALL evitar clips nuevos, síntesis de voz, IA en runtime, servicios externos y reproducción superpuesta; el texto de respaldo SHALL ser suficiente para completar la actividad.

#### Scenario: Clip ausente o discordante
- **GIVEN** el clip correspondiente no existe, falla o no describe la operación activa
- **WHEN** se solicita o repite una pista
- **THEN** no se reproduce una narración incorrecta y permanecen disponibles texto, grupos, controles y navegación
