# Spec Delta

## ADDED Requirements

### Requirement: El reto opcional se ofrece dentro del contexto de Aventura

Cuando el plan determinista incluya un reto opcional, la interfaz SHALL presentarlo como la siguiente actividad contextual del recorrido, con texto visible y controles para completar, reintentar, pedir ayuda u omitir. SHALL conservar semilla, objetivo y estado del plan al omitir o abandonar, y SHALL mantener el reto fuera de dominio, estrellas, puntaje, desbloqueos y progreso obligatorio.

#### Scenario: El reto aparece sin abrir un modo independiente

- **DADO** un plan determinista que contiene un reto opcional
- **CUANDO** el niño avanza desde Inicio hasta el punto planificado
- **ENTONCES** ve el reto dentro de Aventura, sin menú infantil de modos ni navegación al catálogo anterior

#### Scenario: Abandonar u omitir retorna al mismo recorrido

- **DADO** un reto opcional activo dentro de Aventura
- **CUANDO** el niño lo omite o lo abandona
- **ENTONCES** el plan conserva su identidad y progreso confirmado, la actividad no agrega evidencia de acierto ni penalidad y el niño retorna al contexto previsto para continuar
