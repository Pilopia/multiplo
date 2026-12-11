# world-catalog Specification

## Purpose

Define un catálogo local, versionado y extensible para describir Mundo 1, sus niveles, factores y objetivos sin habilitar mundos futuros ni implementar actividades de incrementos posteriores.

## Requirements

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

### Requirement: Describe objetivos pedagógicos como metadatos

El catálogo SHALL permitir objetivos versionados para agrupaciones, sumas repetidas, conteo, conteo por intervalos, patrones, series, multiplicación y memoria/asociación. Estos objetivos SHALL declarar familia, grado y fase elegible y SHALL enlazar plantillas, mecánicas, pistas, feedback y audio IDs sin crear mundos futuros ni lógica de adaptación de #53.

#### Scenario: Objetivos de Mundo 1
- **GIVEN** se consulta el catálogo de Mundo 1
- **WHEN** se leen los objetivos de sus niveles
- **THEN** están presentes los objetivos versionados de agrupaciones, sumas repetidas, conteo, conteo por intervalos, patrones, series, multiplicación y memoria/asociación con sus fases y grados

#### Scenario: Objetivos ejecutables por el catálogo
- **GIVEN** un nivel contiene un objetivo de patrones o series
- **WHEN** se solicita una actividad para una fase elegible
- **THEN** el objetivo puede seleccionar una plantilla y mecánica habilitadas sin habilitar un mundo futuro ni sustituir la orquestación de #53

#### Scenario: Objetivos no ejecutables en M01
- **GIVEN** un nivel de Mundo 1 contiene un objetivo con una fase elegible
- **WHEN** se carga el nivel para jugar y se solicita una actividad de esa fase
- **THEN** el objetivo enlaza y selecciona una plantilla y una mecánica habilitadas del catálogo, sin habilitar mundos futuros ni ejecutar la orquestación de #53

### Requirement: Rechaza contenido catalogado no habilitado

La estructura del catálogo SHALL admitir mundos adicionales con IDs, versión, niveles y objetivos válidos, pero la selección ofrecida al jugador SHALL incluir únicamente mundos explícitamente habilitados. Un mundo no habilitado SHALL no aparecer en la UI, no publicarse ni alterar Mundo 1.

#### Scenario: Mundo futuro presente pero no habilitado
- **GIVEN** un fixture local añade un Mundo 2 válido con `enabled=false`
- **WHEN** se carga el catálogo y se renderiza Home
- **THEN** el catálogo puede conservar el Mundo 2 para pruebas, pero la UI solo ofrece Mundo 1 y su estado no modifica sus niveles

#### Scenario: No publicar mundos futuros
- **GIVEN** el catálogo contiene un mundo futuro no habilitado
- **WHEN** se prepara la lista de contenido visible o publicable
- **THEN** el mundo futuro queda fuera de ambas listas y no se crea una ruta nueva para acceder a él

### Requirement: Presenta el catálogo habilitado con los controles existentes

La aplicación SHALL presentar las actividades habilitadas mediante Home, controles, estrella, guía y texto de respaldo existentes, manteniendo el juego invitado sin autenticación obligatoria. Un fallo de audio o almacenamiento SHALL dejar disponible el juego y no SHALL alterar la selección determinista.

#### Scenario: Inicio de jugador invitado
- **GIVEN** un jugador nuevo entra al juego sin cuenta
- **WHEN** se carga Home
- **THEN** Mundo 1 y su nivel inicial aparecen disponibles con los controles existentes, sin selector vacío ni obligación de autenticación

#### Scenario: Fallback de recursos locales
- **GIVEN** Fola, un efecto sonoro o el almacenamiento local no está disponible
- **WHEN** se carga Home o se selecciona un nivel habilitado
- **THEN** permanecen los textos, controles y navegación de Mundo 1 y el juego no se bloquea
