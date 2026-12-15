# Spec Delta

## ADDED Requirements

### Requirement: Aventura consume agrupaciones como actividad obligatoria sin duplicar el motor

Cuando el plan determinista seleccione una agrupación obligatoria, Aventura SHALL reutilizar la tarjeta y validación de agrupaciones existentes, conservar la orientación `a×b = a grupos de b`, los controles visibles accesibles y la corrección por acción real del niño. La actividad SHALL permanecer distinta de un acceso infantil directo al catálogo y su resultado SHALL respetar el aislamiento de evidencia definido por la capacidad.

#### Scenario: La tarjeta obligatoria se completa desde la entrada normal

- **DADO** un plan con agrupación obligatoria `3×2`
- **CUANDO** el niño entra por Inicio, modifica la tarjeta mediante controles visibles y comprueba una construcción con tres grupos de dos
- **ENTONCES** la tarjeta acepta la agrupación, Aventura avanza una sola vez al siguiente paso y la representación muestra tres grupos, suma seis y orientación dirigida

#### Scenario: Un intento incorrecto bloquea el avance sin penalizar

- **DADO** una agrupación obligatoria `3×2` con grupos desiguales cuyo total es seis
- **CUANDO** el niño comprueba la construcción y pulsa continuar
- **ENTONCES** la actividad rechaza la igualdad, conserva índice y estado para corregirla, no registra un éxito ficticio y no aplica castigo

## MODIFIED Requirements

### Requirement: Mantiene la práctica opcional y aislada de la ronda evaluable

La práctica de agrupaciones SHALL consumirse únicamente como actividad obligatoria seleccionada por Aventura. El catálogo o ruta infantil directa de prácticas SHALL dejar de ofrecer esta actividad como opción independiente; el área adulta y sus capacidades autorizadas SHALL conservarse.

#### Scenario: La tarjeta solo se abre desde Aventura

- **DADO** un niño que inicia el recorrido normal
- **CUANDO** llega a la actividad de agrupaciones
- **ENTONCES** la tarjeta aparece dentro de Aventura y no como una entrada infantil independiente

Cuando Aventura seleccione una agrupación, el niño SHALL resolverla mediante la tarjeta y validación existentes antes de continuar. La actividad SHALL permanecer bloqueada ante una respuesta ausente o incorrecta y SHALL no ofrecer el control de omisión reservado para retos opcionales. La práctica SHALL consumirse dentro del recorrido contextual y no SHALL ofrecerse como entrada infantil directa al catálogo; el área adulta y sus capacidades autorizadas SHALL conservarse.

#### Scenario: Un intento incorrecto conserva la actividad

- **DADO** una agrupación obligatoria con grupos desiguales
- **CUANDO** el niño comprueba la construcción
- **ENTONCES** la actividad conserva su índice y permite corregirla sin penalización, sin convertirse en una ronda evaluable ni alterar sus estrellas, dominio o desbloqueos

#### Scenario: Entra a práctica sin cambiar la ronda

- **DADO** el jugador está en el recorrido contextual antes de una ronda evaluable
- **CUANDO** Aventura presenta la agrupación obligatoria y luego vuelve al ciclo
- **ENTONCES** la ronda conserva su estado evaluable original, sin contadores de práctica mezclados

#### Scenario: La práctica no otorga estrellas

- **DADO** el jugador completa correctamente una construcción dentro de Aventura
- **CUANDO** sale de la actividad y consulta su progreso
- **ENTONCES** las estrellas permanecen separadas de la práctica y la actividad no desbloquea ni bloquea tablas
