# Spec Delta

## ADDED Requirements

### Requirement: Genera variantes de agrupación reproducibles y no resueltas

El generador local SHALL incluir en el payload de la actividad la variante de agrupación, el objetivo dirigido, el estado inicial y la solución esperada. Con la misma semilla, versión, configuración e historial SHALL producir la misma variante y payload; SHALL rechazar o regenerar determinísticamente una instancia cuya configuración inicial ya esté resuelta.

#### Scenario: Misma semilla conserva la variante y el estado
- **DADO** una semilla y configuración válidas para una actividad de agrupaciones
- **CUANDO** se genera el plan dos veces
- **ENTONCES** ambas actividades tienen la misma variante, objetivo, estado inicial y solución, y ninguna inicia resuelta

#### Scenario: Instancia inicial resuelta no se presenta
- **DADO** una semilla que produciría construir con 2,2,2, redistribuir ya igualado o completar sin huecos
- **CUANDO** el validador inspecciona la actividad
- **ENTONCES** la instancia se regenera de forma determinista o se descarta y nunca se muestra como reto ya resuelto
