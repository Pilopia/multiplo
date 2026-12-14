# Spec Delta

## ADDED Requirements

### Requirement: Las rutas de interacción comparten validación y transición

La tarjeta de Aventura SHALL enviar al mismo estado de respuesta y al mismo
validador las acciones de arrastre, teclado, toque y clic para una serie o una
agrupación. Una respuesta correcta SHALL fijarse antes de habilitar el avance y
una respuesta incorrecta SHALL conservar el estado editable y el feedback,
independientemente de la ruta usada.

#### Scenario: Error por arrastre y corrección por botones

- **DADO** una serie o agrupación cuyo estado inicial no es válido
- **CUANDO** el niño intenta corregirla arrastrando y después usa los botones
- **ENTONCES** ambos intentos se validan con el mismo contrato, el error no
  reinicia el estado y la corrección válida habilita un único avance

#### Scenario: Acierto por arrastre no duplica el avance

- **DADO** una actividad que queda correcta al soltar un término u objeto
- **CUANDO** se disparan eventos de finalización o el niño pulsa Continuar más
  de una vez
- **ENTONCES** el resultado se entrega una sola vez y la actividad no registra
  un segundo acierto ni cambia de actividad dos veces

### Requirement: La interacción conserva progreso ante cancelación o destino inválido

La ejecución de una acción de arrastre SHALL mantener separados el estado
transitorio del gesto y el estado confirmado de la actividad. Cancelar o soltar
fuera de destino SHALL producir el mismo resultado observable que no realizar
la acción, sin alterar evidencia, progreso, estrellas o desbloqueos.

#### Scenario: Gesto inválido no cambia progreso

- **DADO** una actividad con progreso y estado lógico confirmados
- **CUANDO** el niño inicia un arrastre y lo cancela o lo suelta fuera de
  destino
- **ENTONCES** el estado confirmado y el progreso permanecen idénticos, el
  elemento sigue disponible y la actividad puede continuar por controles
  equivalentes
