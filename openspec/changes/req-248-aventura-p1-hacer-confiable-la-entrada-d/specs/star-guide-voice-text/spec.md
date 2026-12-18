# Spec Delta

## ADDED Requirements

### Requirement: La narración de bienvenida es opcional y cancelable
La narración de bienvenida SHALL usar únicamente el audio aprobado y su ID canónico cuando corresponda. Su inicio, demora, rechazo o fallo SHALL ser independiente de la disponibilidad de `Continuar`; al cambiar a la primera actividad, cualquier reproducción pendiente SHALL poder cancelarse sin bloquear el texto ni la interacción.

#### Scenario: Audio pendiente no bloquea Continuar
- **DADO** la narración de bienvenida permanece pendiente de carga
- **CUANDO** el niño pulsa `Continuar`
- **ENTONCES** la aplicación presenta la primera actividad con texto equivalente sin esperar el audio

#### Scenario: Audio rechazado deja fallback textual
- **DADO** el navegador rechaza la reproducción automática o el clip falla
- **CUANDO** se inicia la bienvenida y después se pulsa `Continuar`
- **ENTONCES** el texto localizado permanece visible, el juego continúa y no se selecciona otro audio ni locale como sustituto
