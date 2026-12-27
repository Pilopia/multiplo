## ADDED Requirements

### Requirement: Cobertura explícita de 1 × 1 a 1 × 10 en Mundo Manzana dentro de Aventura

En la **Tabla del 1** (Mundo Manzana) dentro de Aventura, el sistema SHALL proponer operaciones explícitas `1 × b` (`1..10`) reutilizando los recursos visuales de la escena sin revelar el resultado, guardando cobertura por perfil, retomando `#262` y `#272` según su estado real sin saltarse `#272`, excluyendo sumas o secuencias heredadas y manteniendo `360 × 740` sin scroll en `es-419`, `pt-BR` y `en-US`.

#### Scenario: Retomar una tabla parcialmente practicada en Mundo Manzana
- **GIVEN** un niño invitado que completó `#262` y `#272` y practicó solo algunas operaciones de `1 × 1 … 1 × 10`
- **WHEN** sale y regresa por **Nueva aventura** (o inicia otra ronda de Tabla del 1)
- **THEN** el juego conserva su avance por perfil y le propone una operación pendiente `1 × b` con la estética de Mundo Manzana sin repetir `#262` ni `#272`
- **AND** mantiene la operación `1 × b` visible sin mostrar el resultado antes de que responda

#### Scenario: Salida y reingreso entre la introducción (#262) y el puente (#272)
- **GIVEN** un niño invitado que completó `#262` (`introCompleted === true`) pero no ha completado `#272` (`commuteCompleted === false`)
- **WHEN** sale y regresa por **Nueva aventura** o inicia otra ronda de Tabla del 1
- **THEN** el juego no repite `#262` y retoma `#272` desde su checkpoint si quedó a medias, o lo ofrece desde el inicio si aún no empezó, sin deducir su finalización por haber terminado `#262`

#### Scenario: Completar sin confundir cobertura con dominio ni contar actividades ajenas
- **GIVEN** que el niño completa los retos de multiplicación repartidos en varias rondas cortas en Mundo Manzana, incluyendo al menos una corrección tras error
- **WHEN** se comprueba la cobertura de la Tabla del 1 en ese perfil
- **THEN** existe evidencia directa de las diez operaciones de `1 × 1` a `1 × 10`
- **AND** la respuesta corregida completa la práctica sin registrarse como acierto inicial ni dominio
- **AND** ningún caso se dio por practicado solo por contar, ver una demostración o resolver un patrón, ni se intercalaron «Construye una suma», `1 + 1 = 2` o `44, 45, 46, 47` como práctica obligatoria

#### Scenario: Experiencia móvil 360 × 740, accesibilidad de la estrella y soporte trilingüe
- **GIVEN** un móvil vertical de `360 × 740` CSS px con sonido apagado en `es-419`, `pt-BR` o `en-US`
- **WHEN** el jugador recorre las escenas de Mundo Manzana (`#262`, `#272` y práctica `1 × 1 … 1 × 10`), responde, se equivoca y corrige
- **THEN** consigna, operación `1 × b`, recursos visuales de Mundo Manzana sin revelar la respuesta, opciones y acción principal caben sin scroll horizontal ni vertical, sin dropdowns ni botones competidores y sin desplazar la página con el gesto táctil
- **AND** ninguna escena de Mundo Manzana expone «Fola» en texto, audio de interfaz ni nombres accesibles (`alt=""` si la estrella es decorativa o descripción localizada de la estrella si aporta información)
