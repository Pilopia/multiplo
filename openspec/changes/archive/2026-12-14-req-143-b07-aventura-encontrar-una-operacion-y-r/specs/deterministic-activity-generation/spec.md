# Spec Delta

## ADDED Requirements

### Requirement: B07 genera objetivos y opciones reproducibles

La generación de ambas plantillas SHALL depender únicamente de semilla, versión, configuración e historial declarados. La misma entrada SHALL reproducir objetivo, orientación, grado, representación, orden y opciones; los factores SHALL permanecer entre 1 y 10.

#### Scenario: La misma semilla conserva una instancia B07
- **DADO** una semilla, versión y configuración válidas
- **CUANDO** se genera dos veces una instancia de `multiplicacion-template-2` o `multiplicacion-template-3`
- **ENTONCES** objetivo, representación, opciones y orden son idénticos

### Requirement: B07 rechaza alternativas ambiguas

El validador SHALL rechazar o regenerar determinísticamente cualquier instancia con cero o más de una respuesta válida. En `multiplicacion-template-2` no SHALL presentar dos operaciones que produzcan el mismo objetivo, incluidas las conmutadas cuando resulten equivalentes; en `multiplicacion-template-3` no SHALL presentar dos expresiones compatibles con el arreglo y su orientación indicada.

#### Scenario: Se elimina una operación conmutada válida
- **DADO** un objetivo para el que una operación y su conmutada producen el mismo resultado
- **CUANDO** se construyen las opciones de encontrar operación
- **ENTONCES** solo queda una candidata válida para el objetivo y la alternativa conmutada no se presenta como distractor

#### Scenario: Se rechaza un arreglo con dos expresiones válidas
- **DADO** un arreglo de grupos cuya orientación no permite distinguir dos expresiones
- **CUANDO** se valida la instancia de relacionar representación
- **ENTONCES** la instancia se descarta o regenera de forma determinista y no llega a la interfaz
