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
