# Spec Delta

## ADDED Requirements

### Requirement: Aísla la práctica del progreso local y de los desbloqueos

La persistencia SHALL conservar el estado de la práctica solo como estado efímero o evidencia separada no evaluable; entrar, ajustar, comprobar, reiniciar o abandonar la práctica no SHALL escribir estrellas, rondas calificadas, factores de dominio, tablas abiertas ni desbloqueos. Los desbloqueos existentes SHALL ser no regresivos.

#### Scenario: Practicar no desbloquea una tabla
- **GIVEN** la tabla siguiente está bloqueada y el jugador aún no cumple sus requisitos
- **WHEN** completa varias construcciones correctas en la práctica
- **THEN** la tabla sigue bloqueada y el progreso muestra únicamente la evidencia evaluable existente

#### Scenario: Practicar no revoca un desbloqueo
- **GIVEN** una tabla ya está desbloqueada
- **WHEN** el jugador abandona o reinicia una práctica con errores
- **THEN** la tabla permanece desbloqueada y las estrellas y requisitos previos no retroceden

