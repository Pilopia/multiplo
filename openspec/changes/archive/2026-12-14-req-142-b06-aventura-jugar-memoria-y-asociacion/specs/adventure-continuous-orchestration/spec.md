# Spec Delta

## ADDED Requirements

### Requirement: Aventura presenta Memoria/asociación como actividad contextual completables

La ruta normal de Aventura SHALL poder presentar la actividad B06 como una tarjeta contextual con una relación explícita, grado determinista y cantidad de pares visible sin revelar sus equivalencias. La tarjeta SHALL conservar el ciclo y permanecer fuera de la evaluación clásica, dominio, estrellas y desbloqueos.

#### Scenario: El niño entra desde la ruta normal
- **DADO** un invitado que inicia o continúa una aventura con una actividad B06 seleccionada
- **CUANDO** llega a la tarjeta de Memoria/asociación
- **ENTONCES** ve la relación y el grado en texto, puede comenzar con tarjetas ocultas y la actividad no aparece como una quinta pregunta evaluable

### Requirement: El avance de B06 requiere completar todos los pares

La transición posterior a la tarjeta SHALL permanecer bloqueada mientras exista algún par sin resolver. Un intento incompatible SHALL conservar el índice y permitir seguir jugando; completar el último par SHALL habilitar un único avance y limpiar el feedback anterior al cambiar de actividad.

#### Scenario: El intento incorrecto no permite avanzar
- **DADO** una tarjeta B06 con un par incompatible revelado y otro par pendiente
- **CUANDO** el niño confirma el intento incompatible y trata de continuar
- **ENTONCES** el índice no cambia, las tarjetas vuelven a estar disponibles y el control de avance permanece bloqueado

#### Scenario: Todos los pares permiten un solo avance
- **DADO** una tarjeta B06 cuyo último par compatible acaba de confirmarse
- **CUANDO** el niño pulsa Continuar una vez y vuelve a pulsarlo
- **ENTONCES** la aventura avanza una sola vez a la siguiente actividad, sin repetir el feedback de B06 ni registrar dominio o estrellas por la práctica
