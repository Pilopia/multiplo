# Spec Delta

## MODIFIED Requirements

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

### Requirement: Presenta el catálogo habilitado con los controles existentes

La aplicación SHALL presentar las actividades habilitadas mediante Home, controles, estrella, guía y texto de respaldo existentes, manteniendo el juego invitado sin autenticación obligatoria. Un fallo de audio o almacenamiento SHALL dejar disponible el juego y no SHALL alterar la selección determinista.

#### Scenario: Inicio de jugador invitado
- **GIVEN** un jugador nuevo entra al juego sin cuenta
- **WHEN** se carga Home
- **THEN** Mundo 1 y su nivel inicial aparecen disponibles con los controles existentes, sin selector vacío ni obligación de autenticación

#### Scenario: Fallback de recursos locales
- **GIVEN** Fola, un efecto sonoro o el almacenamiento local no está disponible
- **WHEN** se carga Home o se selecciona una actividad habilitada
- **THEN** permanecen los textos, controles y navegación de Mundo 1 y el juego no se bloquea
