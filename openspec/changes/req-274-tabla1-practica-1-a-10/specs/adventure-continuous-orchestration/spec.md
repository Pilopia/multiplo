## ADDED Requirements

### Requirement: Cobertura explícita de 1 × 1 a 1 × 10 en Aventura para Tabla del 1

En la **Tabla del 1** dentro de Aventura, el sistema SHALL proponer operaciones explícitas `1 × b` (`1..10`) en rondas cortas guardando localmente la cobertura por perfil, priorizando pendientes, evitando repetir la introducción `#262` ya completada, sin revelar el resultado ni intercalar sumas o secuencias heredadas como práctica obligatoria, en `360 × 740` sin scroll y en `es-419`, `pt-BR` y `en-US`.

#### Scenario: Retomar una tabla parcialmente practicada
- **GIVEN** un niño invitado que terminó la introducción (`#262`) y practicó solo algunas operaciones de `1 × 1 … 1 × 10`
- **WHEN** sale y regresa por **Nueva aventura** (o inicia otra ronda de Tabla del 1)
- **THEN** el juego conserva su avance por perfil y le propone una operación pendiente sin repetir la introducción obligatoria
- **AND** no le muestra el resultado antes de que responda

#### Scenario: Completar sin confundir cobertura con dominio ni contar actividades ajenas
- **GIVEN** que el niño completa los retos de multiplicación repartidos en varias rondas cortas, incluyendo al menos una corrección tras error
- **WHEN** se comprueba la cobertura de la Tabla del 1 en ese perfil
- **THEN** existe evidencia directa de las diez operaciones de `1 × 1` a `1 × 10`
- **AND** la respuesta corregida completa la práctica sin registrarse como acierto inicial ni dominio
- **AND** ningún caso se dio por practicado solo por contar, ver una demostración o resolver un patrón, ni se intercalaron «Construye una suma», `1 + 1 = 2` o `44, 45, 46, 47` como práctica obligatoria

#### Scenario: Experiencia móvil 360 × 740 y soporte trilingüe
- **GIVEN** un móvil vertical de `360 × 740` CSS px con sonido apagado en `es-419`, `pt-BR` o `en-US`
- **WHEN** el jugador responde, se equivoca y corrige un reto de `1 × 1 … 1 × 10`
- **THEN** consigna, operación, apoyo sin revelar la respuesta, opciones y acción principal caben sin scroll horizontal ni vertical, sin dropdowns ni botones competidores y sin desplazar la página con el gesto táctil
