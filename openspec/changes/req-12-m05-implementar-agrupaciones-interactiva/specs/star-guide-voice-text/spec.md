# Spec Delta

## ADDED Requirements

### Requirement: La guía de la práctica siempre tiene texto de respaldo

Cada instrucción o feedback de la práctica SHALL tener una forma textual visible equivalente. La disponibilidad de Fola SHALL ser opcional: un fallo de audio, preferencia de silencio o almacenamiento no disponible no SHALL impedir manipular, comprobar, reiniciar o abandonar la actividad.

#### Scenario: Guía textual sin clip
- **GIVEN** el clip local solicitado no puede reproducirse
- **WHEN** se muestra una instrucción de agrupación
- **THEN** aparece el texto equivalente y los controles siguen operativos

#### Scenario: Audio disponible sin bloqueo
- **GIVEN** Fola y el almacenamiento local funcionan
- **WHEN** el jugador solicita una frase de guía
- **THEN** puede escucharse el clip existente y el texto permanece disponible sin esperar el audio para continuar

