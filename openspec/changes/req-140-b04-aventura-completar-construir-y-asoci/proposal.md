# Proposal

## Why

La tarjeta de sumas repetidas de Aventura ya necesita distinguir tres aprendizajes observables: completar un sumando ausente, construir una suma con un número determinado de términos y asociar la suma con su producto. El alcance B04 corrige la ambigüedad pedagógica identificada como H-PED-03 y asegura que cada respuesta se valide desde la acción real del niño, no desde un payload preparado.

## What Changes

- Ampliar la actividad de sumas repetidas de Aventura con tres variantes materialmente distintas: completar, construir y asociar.
- Validar `4 + □ + 4` para tres grupos de cuatro aceptando solo `4`, y rechazar distractores aunque el payload contenga valores plausibles.
- Validar la construcción de `4 + 4 + 4` por sus términos, cantidad de términos y correspondencia con tres grupos de cuatro.
- Validar la asociación entre `4 + 4 + 4` y el producto `12`, rechazando al menos una asociación incorrecta.
- Mantener la convención `a×b = a grupos de b`, los límites de factores 1–10, la práctica no evaluable y la reutilización de controles, presentación, recursos y fallback de Aventura.
- Ofrecer controles equivalentes de clic/toque y teclado, con acciones del niño observables desde la entrada normal.
- Añadir pruebas unitarias negativas y positivas y una prueba E2E local que cubra el recorrido de UI sin llamadas externas; dejar preparada la compatibilidad con `MULTIPLO_STAGING_URL` para la ejecución post-PR1.

## Capabilities

### New Capabilities

- Ninguna.

### Modified Capabilities

- `openspec/specs/optional-sums-patterns-practice`: especificar las tres variantes de sumas repetidas, sus modelos de respuesta y validación independiente de payload.
- `openspec/specs/adventure-continuous-orchestration`: especificar la presentación de la tarjeta B04 dentro del entrenamiento y su retorno al ciclo sin alterar el progreso evaluable.
- `openspec/specs/interactive-grouping-practice`: conservar y precisar la reutilización de controles, representación de grupos y separación de la manipulación de la navegación para las nuevas variantes.

## Impact

- Afecta el catálogo/generador y el renderizado/validador de actividades de sumas repetidas, junto con la tarjeta de Aventura y sus controles accesibles.
- Afecta pruebas unitarias, contrato y E2E de la actividad; la evidencia de navegador debe registrar el recorrido desde la entrada normal.
- No requiere API, backend, migraciones, datos personales, infraestructura, cambios de publicación ni dependencias externas nuevas.
