# interactive-grouping-practice Specification

## Purpose

Define una práctica manipulable, accesible y no evaluable para que el niño construya agrupaciones iguales y arreglos rectangulares, compare orientaciones y conecte cantidades reales con suma repetida y producto sin afectar su progreso.

## Requirements

### Requirement: Construye y comprueba agrupaciones iguales dentro de límites

La práctica SHALL permitir configurar objetivos `a×b` con `a` y `b` entre 1 y 10 inclusive, ajustar entre 1 y 10 grupos y entre 0 y 10 elementos por grupo mientras se construye, y calcular el total desde las cantidades reales. Una solución SHALL ser correcta únicamente cuando contiene exactamente `a` grupos, cada grupo contiene exactamente `b` elementos y la orientación declarada coincide con el objetivo.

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

### Requirement: Expone total, suma y orientación sin mutaciones silenciosas

La práctica SHALL mostrar siempre elementos por grupo, total y suma repetida, y SHALL etiquetar explícitamente la representación como filas o columnas. Un cambio de orientación SHALL ser una acción explícita y conservar el total sin cambiar silenciosamente el objetivo original.

#### Scenario: Cambia explícitamente de tres por dos a dos por tres
- **GIVEN** existe una construcción válida `3×2`
- **WHEN** el jugador selecciona explícitamente mostrar `2×3`
- **THEN** se conserva el total seis, se identifica que la representación cambió y se explica la conmutatividad solo como ejemplo explícito

#### Scenario: Informa un estado parcial
- **GIVEN** la construcción aún está incompleta o tiene grupos distintos
- **WHEN** se visualiza la práctica
- **THEN** se muestran cantidades reales, total real, suma repetida y la etiqueta de filas o columnas sin declarar una solución correcta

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

### Requirement: Mantiene la práctica opcional y aislada de la ronda evaluable

La práctica SHALL estar disponible como actividad opcional desde Mundo 1 y SHALL permanecer separada de la demostración y las cuatro preguntas evaluables. No SHALL otorgar estrellas, registrar aciertos de pregunta, alterar factores de dominio ni cambiar desbloqueos.

#### Scenario: Entra a práctica sin cambiar la ronda
- **GIVEN** el jugador está en Mundo 1 o antes de una ronda clásica
- **WHEN** abre la práctica opcional y luego vuelve
- **THEN** la ronda conserva su demostración, cuatro preguntas y estado evaluable originales, sin contadores de práctica mezclados

#### Scenario: La práctica no otorga estrellas
- **GIVEN** el jugador completa correctamente una construcción
- **WHEN** sale de la práctica y consulta su progreso
- **THEN** las estrellas permanecen entre 0 y 4 según las rondas evaluables y la práctica no desbloquea ni bloquea tablas

### Requirement: Reutiliza recursos locales y degrada la voz con texto

La práctica SHALL reutilizar la manzana SVG y el motor de guía local existente, SHALL ofrecer texto de respaldo para cada frase y SHALL seguir disponible si falla el audio o el almacenamiento local. No SHALL requerir audios nuevos ni servicios externos.

#### Scenario: Fallback de audio o almacenamiento
- **GIVEN** falla la reproducción de Fola o el almacenamiento local no está disponible
- **WHEN** se presenta o se manipula la práctica
- **THEN** permanecen los controles, cantidades, texto y navegación, y la actividad no se bloquea

### Requirement: La práctica conserva la convención visual dirigida de la demostración

La práctica SHALL reutilizar la convención `a×b = a grupos de b` y los recursos visuales aprobados por la demostración existente. Cuando presente un arreglo, SHALL indicar de forma visible si `a` representa filas o columnas y SHALL mantener la correspondencia entre grupos, suma repetida y producto.

#### Scenario: Reutiliza manzanas y orientación
- **GIVEN** se abre una práctica con `3×2`
- **WHEN** se renderiza la agrupación
- **THEN** aparecen tres grupos de dos usando `assets/objects/manzana.svg`, la suma `2+2+2=6` y una etiqueta explícita de filas o columnas

#### Scenario: Conserva la demostración clásica
- **GIVEN** el jugador vuelve desde la práctica a una ronda
- **WHEN** se muestra Aprende
- **THEN** Aprende mantiene una sola demostración no evaluable con su orientación dirigida y recursos existentes, sin incorporar el estado de exploración de la práctica
