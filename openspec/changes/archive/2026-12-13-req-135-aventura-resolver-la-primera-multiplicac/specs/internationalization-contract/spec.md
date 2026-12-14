# Spec Delta

## ADDED Requirements

### Requirement: La primera multiplicación usa textos localizados completos

Las consignas, estados y acciones nuevas de la primera multiplicación SHALL resolverse mediante el mecanismo existente de localización y SHALL tener equivalentes naturales en `es-419`, `pt-BR` y `en-US`. El texto SHALL poder interpolar los factores sin mostrar el motivo interno de selección ni revelar la solución antes de responder.

#### Scenario: Catálogo trilingüe de la actividad
- **DADO** el catálogo local de la primera multiplicación
- **CUANDO** se resuelven sus claves para `es-419`, `pt-BR` y `en-US`
- **ENTONCES** existen textos para consigna, reintento, confirmación, opción de continuar y estado previo al acierto, con parámetros declarados y sin solución embebida en la consigna

#### Scenario: Error y acierto conservan el idioma
- **DADO** un jugador con locale operativo válido
- **CUANDO** comete un error y después acierta
- **ENTONCES** ambos anuncios y la acción `Continuar` usan el mismo locale operativo, sin sustituir el juego invitado ni cambiar otras traducciones de la aplicación
