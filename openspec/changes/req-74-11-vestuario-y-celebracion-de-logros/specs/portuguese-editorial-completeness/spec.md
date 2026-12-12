# Spec Delta

## ADDED Requirements

### Requirement: Completa las cadenas pt-BR del Request #74
El inventario `pt-BR` SHALL incluir las cadenas visibles, accesibles y de fallback de celebración, continuar, vestuario, equipar, quitar, mute y discrepancia editorial que este Change introduzca, con lenguaje infantil natural y sin exigir fases posteriores.

#### Scenario: Recorrido portugués del incremento
- **DADO** un perfil sintético con un accesorio desbloqueado y un logro nuevo
- **CUANDO** se recorre celebrar, continuar, abrir vestuario, equipar y quitar
- **ENTONCES** cada texto resuelve en `pt-BR`, conserva la marca Múltiplo y el juego sigue funcional sin audio

