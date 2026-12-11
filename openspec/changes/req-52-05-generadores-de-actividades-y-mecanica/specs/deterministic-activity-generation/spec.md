# Spec Delta

## MODIFIED Requirements

### Requirement: Varía planes sin perder cobertura ni prerrequisitos

Semillas distintas SHALL poder producir variación en familias, plantillas, mecánicas, recursos u opciones sin cambiar la semántica `a×b`, saltar prerrequisitos, habilitar tablas fuera de 1–10 ni alterar la separación entre preguntas actuales y repaso. La selección SHALL excluir actividades no habilitadas, no repetir una instancia exacta dentro de la ronda o plan existente y cubrir los grados y fases declarados por el catálogo cuando existan alternativas válidas. La no repetición entre ciclos queda fuera de este Change y corresponde a #53. En tablas 2–10 la ronda SHALL conservar tres actividades actuales y una de repaso cuando el catálogo lo permita; el repaso no SHALL contar para la cobertura requerida.

#### Scenario: Semillas distintas varían actividades válidas
- **GIVEN** un catálogo suficiente y dos semillas distintas
- **WHEN** se generan sus planes
- **THEN** existe variación entre los planes y todas sus actividades son válidas

#### Scenario: Conserva actuales y repaso
- **GIVEN** se genera una ronda de una tabla 2–10
- **WHEN** el plan selecciona sus actividades
- **THEN** contiene tres actividades actuales y una de repaso, y marca el repaso separado de la cobertura

#### Scenario: No repite una instancia dentro de la ronda
- **GIVEN** existen dos plantillas y varias instancias habilitadas
- **WHEN** se genera una ronda o plan con una semilla
- **THEN** no se repite la misma instancia exacta dentro de esa ronda o plan

### Requirement: Produce opciones con una única solución

Cada pregunta SHALL tener exactamente tres opciones distintas y exactamente una opción correcta, preservando la semántica `a×b`; ningún distractor SHALL ser ambiguo por conmutatividad ni producir el producto objetivo. Las actividades del catálogo SHALL aplicar la misma garantía de solución única o declarar exhaustivamente su dominio pequeño.

#### Scenario: Opciones válidas por pregunta
- **GIVEN** se valida cualquier pregunta generada del catálogo 1–10
- **WHEN** se inspeccionan sus opciones
- **THEN** hay tres opciones distintas, exactamente una correcta y la operación conserva `a×b`

#### Scenario: Actividad no ambigua
- **GIVEN** una plantilla candidata produce dos soluciones o distractores equivalentes
- **WHEN** el validador inspecciona la instancia
- **THEN** la instancia se descarta o regenera determinísticamente y no se presenta al jugador
