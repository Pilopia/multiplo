# Spec Delta

## ADDED Requirements

### Requirement: Celebra un logro sin alterar el dominio
Cuando un evento confirmado otorga un logro nuevo, el sistema SHALL exponer una celebración breve, idempotente y opcional de abrir el vestuario. La celebración SHALL conservar el progreso pedagógico, las estrellas históricas, el desbloqueo y la posibilidad de continuar.

#### Scenario: Continuación sin vestuario
- **DADO** un perfil sintético que obtiene un logro nuevo
- **CUANDO** aparece la celebración y el jugador elige continuar
- **ENTONCES** continúa el flujo educativo sin abrir el vestuario y el logro y accesorio permanecen otorgados una sola vez

#### Scenario: Relectura de la celebración
- **DADO** una celebración ya procesada para un logro
- **CUANDO** se recarga o se vuelve a mostrar el cierre
- **ENTONCES** se conserva el mismo estado y no se duplican logro, accesorio ni estrellas

