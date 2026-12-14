# Design

## Context

La línea base ya tiene catálogo versionado, actividades contextuales de Aventura, navegación accesible y generadores deterministas para las familias existentes. B06 añade únicamente la interacción de Memoria/asociación descrita en el proposal y sus deltas; conserva el juego invitado, la práctica no evaluable, la semántica dirigida y la infraestructura local.

## Goals / Non-Goals

**Goals:**

- Modelar una instancia B06 con relación, grado, semilla, inventario de tarjetas, pares y estado de revelado explícitos.
- Validar desde las dos tarjetas que el niño selecciona, con estados incompatibles que se recuperan y estados compatibles que quedan resueltos.
- Reutilizar la tarjeta y navegación de Aventura con controles equivalentes de teclado, toque y clic, feedback textual y avance único.
- Cubrir con pruebas negativas y positivas el contrato, la entrada normal y la evidencia visual requerida por el Request #142.

**Non-Goals:**

- No cambiar la ronda clásica, el dominio, las estrellas, el progreso remoto, otros generadores o la evaluación de aprendizaje.
- No añadir audio, backend, API, telemetría, cuentas, persistencia nueva, frameworks ni recursos externos.
- No convertir la memoria o la velocidad en criterio matemático, ni usar payloads inyectados o validadores directos para sustituir acciones E2E.
- No cambiar Pages, DNS, proxy, base path, workflows, infraestructura ni desplegar.

## Decisions

1. **Relación explícita por instancia.** El payload declarará una de `group-sum`, `sum-product` u `operation-product`, junto con la representación dirigida y los IDs estables de cada tarjeta. Se elige frente a inferir la relación por el texto renderizado, porque permite validar grupo↔suma, suma↔producto y operación↔producto sin asociar tarjetas ambiguas.

2. **Grado expresado por cantidad de pares.** La configuración mapeará exploración visual, apoyo y autónomo a 2, 3 y 4 pares respectivamente. Se elige frente a variar velocidad, temporizador o dificultad matemática, porque el issue define una diferencia observable y no penalizadora por cantidad de pares.

3. **Máquina de estados de dos reveladas.** El estado conservará tarjetas ocultas, reveladas, resueltas y disponibles, además de los pares completos. La segunda selección dispara una comparación; incompatibilidad devuelve ambas a ocultas sin mutar los pares completados, compatibilidad las fija como resueltas. Se descarta aceptar una respuesta enviada en el payload, ya que no probaría la acción visible del niño.

4. **Avance condicionado e idempotente.** `Continuar` solo se habilitará cuando todos los pares estén resueltos y una transición consumirá el avance una sola vez. La actividad será registrada como práctica contextual, sin alimentar dominio, estrellas o desbloqueos.

5. **E2E por interfaz observable.** La prueba entrará por `Jugar`/`Continuar`, localizará tarjetas y acciones por nombre o rol visible, ejecutará incompatible antes de compatible y verificará feedback, foco, responsive y red bloqueada. `MULTIPLO_STAGING_URL` será una base opcional para CI después de PR1; el trabajo pre-PR1 usará únicamente servidor local.

## Risks / Trade-offs

- [Risk] Dos tarjetas pueden parecer compatibles solo por texto o por producto con orientación invertida → Mitigación: IDs de relación y objetivo dirigido en el contrato, con validación de equivalencia y regresión para `a×b` frente a su conmutativa.
- [Risk] El clic rápido o una segunda interacción durante la comparación puede duplicar un par → Mitigación: estado de comparación transitorio, bloqueo de selección durante la confirmación y avance idempotente probado en unidad y E2E.
- [Risk] Cuatro pares pueden desbordar un móvil → Mitigación: composición responsive, controles de tamaño táctil y prueba de 360 px sin scroll horizontal.
- [Risk] La tarjeta compartida puede contaminar el recorrido B04/B05 → Mitigación: variante y familia explícitas, regresiones de las actividades anteriores y helper E2E que complete controles visibles por tarjeta.

## Migration Plan

No hay migración de datos ni despliegue autorizado. Apply añadirá la variante B06 detrás del catálogo y la tarjeta existentes; Verify ejecutará unidad, contrato y E2E local antes de PR1 y conservará `POST_PR1_E2E_PENDING` para CI posterior a la fusión. El rollback es revertir el commit del Change, sin transformar datos persistentes.
