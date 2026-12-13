# Spec Delta

## ADDED Requirements

### Requirement: La QA protege la privacidad de la instrumentación existente
La QA SHALL ejecutar la instrumentación existente solo con datos sintéticos y SHALL inspeccionar sus registros para demostrar ausencia de voz, PII, datos infantiles reales y evidencia privada ajena, sin crear telemetría ni enviar datos a la red pública.

#### Scenario: Jugar no registra datos privados
- **DADO** una partida sintética con instrumentación habilitada y red externa bloqueada
- **CUANDO** se juega y se inspeccionan los registros locales
- **ENTONCES** no aparece voz, PII, dato infantil real ni evidencia privada ajena, y el juego no realiza llamadas públicas
