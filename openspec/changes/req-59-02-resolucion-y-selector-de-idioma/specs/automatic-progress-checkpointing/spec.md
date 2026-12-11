# Spec Delta

## ADDED Requirements

### Requirement: Persiste la preferencia de idioma sin mutar el progreso
El sistema SHALL persistir la preferencia manual de idioma en el namespace
activo, separada del checkpoint y sin alterar el ciclo, semilla, actividad,
estado confirmado, evidencia, evaluación, recompensas, desbloqueos o historial.
Al recargar y continuar el juego SHALL recuperar tanto el checkpoint válido como
la preferencia correspondiente al mismo invitado o perfil, sin mezclar contextos.

#### Scenario: Cambio manual conserva checkpoint y progreso
- **Dado** un cambio manual de idioma con un checkpoint y progreso local existentes
- **Cuando** se aplica el cambio, se recarga y se continúa el juego
- **Entonces** se conserva el checkpoint y la preferencia, sin alterar el progreso, la semilla, la evaluación ni las recompensas

#### Scenario: Invitado y perfiles mantienen preferencias aisladas
- **Dado** que el invitado y un perfil autorizado tienen preferencias de idioma distintas
- **Cuando** se cambia de contexto y se recupera el juego
- **Entonces** cada contexto recupera únicamente su propia preferencia y sus propios datos de progreso
