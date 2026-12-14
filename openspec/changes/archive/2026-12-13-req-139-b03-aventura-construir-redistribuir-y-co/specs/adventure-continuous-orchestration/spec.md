# Spec Delta

## ADDED Requirements

### Requirement: Aventura presenta la tarjeta de agrupaciones dentro del entrenamiento

La ruta primaria de Aventura SHALL poder seleccionar la tarjeta de agrupaciones como una oportunidad contextual del entrenamiento, sin exigir un catálogo infantil separado. El niño SHALL poder omitirla o terminarla y volver al mismo ciclo; su resultado SHALL conservar tipo y procedencia, sin convertirse en evidencia autónoma ni alterar la recuperación del ciclo.

#### Scenario: Entrada normal y omisión de la tarjeta
- **DADO** un niño invitado que inicia Aventura mediante `Jugar` o `Continuar`
- **CUANDO** el plan selecciona la actividad de agrupaciones y el niño la omite
- **ENTONCES** la tarjeta aparece dentro del entrenamiento, no se abre un catálogo obligatorio y el ciclo continúa en el contexto siguiente sin penalización

#### Scenario: Completa y vuelve al mismo ciclo
- **DADO** un ciclo de Aventura con la tarjeta de agrupaciones seleccionada
- **CUANDO** el niño completa una de sus tres variantes
- **ENTONCES** la actividad registra su tipo/procedencia, vuelve al ciclo actual y no añade dominio, estrella ni desbloqueo evaluable
