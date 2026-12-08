# Spec Delta

## MODIFIED Requirements

### Requirement: Genera factores y alternativas válidas

El catálogo SHALL contener las 100 parejas `a×b` para `a=1..10` y `b=1..10`. Cada alternativa SHALL ser distinta, exactamente una SHALL ser correcta y los distractores no SHALL producir el producto objetivo, incluso por conmutatividad. Las tres modalidades evaluables SHALL seguir siendo contar grupos visuales, resolver multiplicación con pista visual y escoger la operación que corresponde a un resultado. Los niveles y factores SHALL resolverse mediante los IDs y metadatos del catálogo habilitado, no mediante textos visuales.

#### Scenario: Cobertura matemática total
- **GIVEN** el catálogo de Mundo 1 contiene tablas 1 a 10
- **WHEN** se generan todas las operaciones dirigidas
- **THEN** existen exactamente 100 pares válidos y cada uno tiene producto `a*b`

#### Scenario: No hay distractor ambiguo
- **GIVEN** una pregunta de cualquier modalidad
- **WHEN** se presentan tres alternativas
- **THEN** son distintas y solo una corresponde al producto objetivo; `2×3` no puede ser distractor de `3×2` cuando ambos dan el objetivo

#### Scenario: Mantiene los factores permitidos
- **GIVEN** se genera una pregunta para cualquiera de las tablas 1–10 de Mundo 1
- **WHEN** el motor prepara sus factores
- **THEN** `a` coincide con la tabla del nivel catalogado y `b` está entre 1 y 10 inclusive

#### Scenario: Genera alternativas únicas y válidas
- **GIVEN** se muestra una pregunta evaluable
- **WHEN** se presentan sus alternativas
- **THEN** hay exactamente tres respuestas distintas, una coincide con el resultado correcto y dos son distractores matemáticamente válidos

#### Scenario: Presenta productos numéricos distintos en la modalidad 4
- **GIVEN** la pregunta 4 solicita resolver `a×b` y su resultado es `p`
- **WHEN** se generan sus tres alternativas
- **THEN** se presentan exactamente tres números, uno igual a `p` y dos productos numéricos válidos diferentes entre sí y de `p`, sin mostrar operaciones como alternativas

#### Scenario: Mantiene un único producto correcto en la modalidad 5
- **GIVEN** la pregunta 5 solicita encontrar la multiplicación que produce un total objetivo `p`
- **WHEN** se generan sus tres operaciones candidatas
- **THEN** las tres comparten el primer factor `a` del nivel, sus segundos factores `b` son distintos y exactamente una produce `p`
