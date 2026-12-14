# Spec Delta

## MODIFIED Requirements

### Requirement: Aventura presenta la tarjeta de agrupaciones dentro del entrenamiento

La ruta primaria de Aventura SHALL poder seleccionar la tarjeta de agrupaciones como una oportunidad contextual del entrenamiento, sin exigir un catálogo infantil separado. El niño SHALL poder omitirla o terminarla y volver al mismo ciclo; su resultado SHALL conservar tipo y procedencia, sin convertirse en evidencia autónoma ni alterar la recuperación del ciclo. Cuando la actividad sea de sumas repetidas, la tarjeta SHALL conservar la variante completar, construir o asociar durante el intento y SHALL validar la acción observable del niño.

#### Scenario: Entrada normal y omisión de la tarjeta
- **DADO** un niño invitado que inicia Aventura mediante `Jugar` o `Continuar`
- **CUANDO** el plan selecciona la actividad de agrupaciones y el niño la omite
- **ENTONCES** la tarjeta aparece dentro del entrenamiento, no se abre un catálogo obligatorio y el ciclo continúa en el contexto siguiente sin penalización

#### Scenario: Completa y vuelve al mismo ciclo
- **DADO** un ciclo de Aventura con la tarjeta de agrupaciones seleccionada
- **CUANDO** el niño completa una de sus tres variantes
- **ENTONCES** la actividad registra su tipo/procedencia, vuelve al ciclo actual y no añade dominio, estrella ni desbloqueo evaluable

#### Scenario: La variante de sumas conserva la acción del niño
- **DADO** un ciclo que presenta `4 + □ + 4` para tres grupos de cuatro
- **CUANDO** el niño elige `3` y después `4` mediante los controles visibles
- **ENTONCES** el primer intento incorrecto se rechaza, la tarjeta conserva su variante y solo la elección `4` permite completar y volver al mismo ciclo
