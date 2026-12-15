# Proposal

## Why

La auditoría H-UX-03 · H-QA-04 detectó que actividades obligatorias ya conectadas pueden permitir avanzar sin una respuesta válida, o tratar una actividad desconocida como si estuviera resuelta. El contrato debe ser único en calentamiento, entrenamiento y cierre para que la aventura no registre éxito ni evidencia ficticia, mientras conserva la omisión voluntaria de los retos opcionales.

## What Changes

- Aplicar a toda actividad obligatoria conectada el contrato común de respuesta válida antes de habilitar `Continuar` y antes de cambiar de índice, fase o evidencia.
- Mantener la actividad, su payload, opciones y estado cuando el niño intenta avanzar sin resolver o responde incorrectamente; permitir un único avance después de resolverla válidamente.
- Reconocer la omisión únicamente para retos explícitamente opcionales, sin penalización ni cambio artificial de dominio.
- Ante una plantilla obligatoria desconocida, incompleta o no soportada, ofrecer una salida segura (salir o volver al contexto) sin simular una actividad, marcarla como completada ni registrar aprendizaje.
- Añadir regresiones negativas y positivas, y un recorrido E2E desde la entrada normal de Aventura con red externa bloqueada; no rediseñar generadores ni modificar infraestructura.

## Capabilities

### New Capabilities

<!-- No se introduce una capacidad nueva; se endurecen contratos de capacidades existentes. -->

### Modified Capabilities

- `adventure-continuous-orchestration`: exigir resolución válida y avance único para todas las actividades obligatorias conectadas en las tres fases, con salida segura para obligatorias desconocidas y omisión exclusiva de retos opcionales.
- `question-round-engine`: reutilizar el contrato común de validación, bloqueo y avance para actividades obligatorias de las familias ya conectadas, sin fabricar respuestas ni evidencia para payloads no soportados.
- `pedagogical-adventure-qa`: cubrir negativamente el intento de avanzar sin resolver, positivamente la resolución seguida de un único avance, la omisión de retos opcionales y la salida segura de plantillas obligatorias desconocidas.

## Impact

- Afecta el orquestador de Aventura y los adaptadores/validadores de actividades ya conectados en `warming`, `practice` y `closing`, además de sus pruebas unitarias y E2E.
- Depende funcionalmente de #147 y de las conexiones de actividades de #138, #139, #140, #141, #142 y #143; no amplía sus generadores ni agrega nuevas familias.
- No cambia API, almacenamiento durable, publicación, Pages, DNS, workflows, infraestructura, cuentas ni tratamiento de datos infantiles. La validación usa servidor local, datos sintéticos y red externa bloqueada; la integración `e2e-staging` quedará preparada para CI posterior al PR1 sin ejecutarse contra el staging previo durante Apply/Verify.
