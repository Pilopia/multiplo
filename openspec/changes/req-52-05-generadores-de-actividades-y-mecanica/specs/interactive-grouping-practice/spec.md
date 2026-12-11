# Spec Delta

## MODIFIED Requirements

### Requirement: Construye y comprueba agrupaciones iguales dentro de límites

La práctica SHALL permitir configurar objetivos `a×b` con `a` y `b` entre 1 y 10 inclusive, ajustar entre 1 y 10 grupos y entre 0 y 10 elementos por grupo mientras se construye, y calcular el total desde las cantidades reales. Una solución SHALL ser correcta únicamente cuando contiene exactamente `a` grupos, cada grupo contiene exactamente `b` elementos y la orientación declarada coincide con el objetivo; un total correcto con grupos desiguales SHALL ser incorrecto.

#### Scenario: Construye tres grupos de dos
- **GIVEN** el objetivo dirigido es `3×2`
- **WHEN** el jugador forma tres grupos de dos elementos y comprueba
- **THEN** se muestran tres grupos de dos, el total seis, la suma `2+2+2=6` y la construcción se reconoce como correcta

#### Scenario: Rechaza grupos desiguales con total correcto
- **GIVEN** el objetivo dirigido es `3×2`
- **WHEN** el jugador forma tres grupos desiguales cuya suma total es seis y comprueba
- **THEN** la práctica no acepta la solución como tres grupos de dos, guía a igualar los grupos y no afirma que sea correcta

#### Scenario: Respeta límites de construcción
- **GIVEN** el jugador configura o ajusta un objetivo y su construcción
- **WHEN** intenta superar los límites permitidos
- **THEN** `a`, `b` y la cantidad de grupos permanecen entre 1 y 10, cada grupo permanece entre 0 y 10 elementos durante la construcción, y el total refleja únicamente cantidades válidas

### Requirement: Ofrece controles equivalentes y exploración sin penalización

La práctica SHALL poder manipularse mediante toque, clic de ratón o teclado con selección y/o controles `+/-`; arrastrar no SHALL ser obligatorio. Comprobar, reiniciar, abandonar o volver SHALL ser operaciones sin castigo y no SHALL modificar el progreso existente.

#### Scenario: Usa controles equivalentes
- **GIVEN** un objetivo de agrupación válido
- **WHEN** el jugador modifica grupos o elementos usando toque, ratón o teclado
- **THEN** cada modalidad produce el mismo estado lógico y permite ajustar la construcción sin requerir arrastre

#### Scenario: Reinicia o abandona sin alterar progreso
- **GIVEN** el jugador está explorando una práctica
- **WHEN** comprueba, reinicia o abandona la actividad
- **THEN** no recibe penalización y las estrellas, métricas, rondas y desbloqueos existentes permanecen sin cambios
