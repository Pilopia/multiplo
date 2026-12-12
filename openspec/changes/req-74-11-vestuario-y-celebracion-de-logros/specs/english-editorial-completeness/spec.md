# Spec Delta

## ADDED Requirements

### Requirement: Completa las cadenas en-US del Request #74
El inventario `en-US` SHALL incluir las cadenas visibles, accesibles y de fallback de celebración, continuar, vestuario, equipar, quitar, mute y discrepancia editorial que este Change introduzca, con inglés estadounidense comprensible y sin exigir incrementos posteriores.

#### Scenario: Recorrido inglés del incremento
- **DADO** un perfil sintético con un accesorio desbloqueado y un logro nuevo
- **CUANDO** se recorre celebrar, continuar, abrir vestuario, equipar y quitar
- **ENTONCES** cada texto resuelve en `en-US`, conserva la marca Múltiplo y el juego sigue funcional sin audio

