# Spec Delta

## MODIFIED Requirements

### Requirement: Define el catálogo versionado de Mundo 1

El sistema SHALL disponer de un catálogo local con versión explícita, identificadores estables independientes de los textos visuales y una entrada habilitada para Mundo 1. Mundo 1 SHALL representar los fundamentos de multiplicación con niveles 1–10; cada nivel SHALL identificar su tabla `a` y permitir factores `b` del 1 al 10, interpretando `a×b` como `a` grupos de `b`. El generador SHALL poder recorrer las 100 parejas dirigidas del catálogo mediante una entrada determinista sin habilitar contenido futuro.

#### Scenario: Catálogo inicial de Mundo 1
- **GIVEN** se carga el catálogo local vigente
- **WHEN** se consultan los mundos habilitados
- **THEN** Mundo 1 está disponible con niveles estables 1–10, factores `b` del 1 al 10 y textos visuales separados de sus IDs

#### Scenario: Convención matemática del nivel
- **GIVEN** el catálogo contiene el nivel de la tabla 3 y el factor `b=2`
- **WHEN** se solicita su operación dirigida
- **THEN** representa `3×2` como tres grupos de dos y conserva ese orden en los metadatos

#### Scenario: Catálogo completo para generación
- **GIVEN** se consulta el catálogo habilitado de Mundo 1
- **WHEN** el generador enumera sus parejas
- **THEN** encuentra exactamente los 100 pares `a=1..10`, `b=1..10` sin incluir mundos no habilitados
