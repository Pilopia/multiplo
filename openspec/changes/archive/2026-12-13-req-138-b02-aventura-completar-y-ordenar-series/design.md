# Design

## Context

El catálogo de B01 ya entrega `terms`, `answer`, `step`, `direction` y
`gapIndex`, y sus validadores distinguen series de patrones. La tarjeta de
Aventura debe consumir ese contrato en la entrada normal del juego sin
recalcular una posición fija ni alterar el motor de otras familias. La
motivación y los escenarios observables están en `proposal.md` y en las tres
deltas de `specs/`.

## Goals / Non-Goals

**Goals:**

- Conectar el payload de series con la representación visible de completar y
  ordenar.
- Mantener una sola máquina de estado de respuesta: intento editable, error,
  acierto fijado y transición única.
- Dar una alternativa accesible al arrastre mediante botones semánticos de
  movimiento, con foco observable y comportamiento equivalente por teclado y
  toque.
- Reutilizar el validador de series y separar la validación de patrones.

**Non-Goals:**

- No cambiar la generación, dificultad o semilla del catálogo de B01.
- No implementar arrastre, nuevas familias, adaptación, persistencia,
  sincronización, audio nuevo ni backend.
- No cambiar la publicación, infraestructura, Pages, workflows, API común o
  staging.

## Decisions

### Consumir el payload como fuente única de posición y solución

La tarjeta leerá `gapIndex`, `answer`, `direction` y `step` directamente del
payload y construirá la vista a partir de esos datos. La comprobación completará
la secuencia en la posición declarada y verificará la progresión completa; no
derivará el hueco por posición visual ni asumirá que el índice es 1.

Alternativa descartada: mantener un índice fijo o inferirlo desde el número de
términos visibles. Esa estrategia reproduce el defecto de B02 y no representa
las semillas con hueco interior variable.

### Modelar ordenar como estado de términos y comandos de movimiento

La variante descendente conservará un arreglo de términos actual y el índice
seleccionado. Cada control moverá solo el término seleccionado a la posición
adyacente válida, actualizará el DOM y devolverá el foco al término/control
correspondiente. La comprobación comparará el arreglo completo con la solución
descendente reconstruida desde el paso firmado.

Alternativa descartada: aceptar cualquier selección que contenga los mismos
valores o corregir el orden automáticamente. Eso permitiría avanzar sin que el
niño construya la secuencia y ocultaría los intentos que deben poder corregirse.

### Compartir la transición y conservar el error

Completar y ordenar usarán el mismo contrato de respuesta de la tarjeta:
respuesta pendiente, error reintentable y acierto terminal antes de
`Continuar`. Tras un error se conservarán términos/opciones y feedback; tras un
acierto se deshabilitarán comprobaciones duplicadas y se hará idempotente el
avance.

Alternativa descartada: crear un flujo paralelo para series. Aumentaría la
probabilidad de divergencia en foco, feedback, persistencia de primer intento y
transición.

### Controles nativos en vez de arrastre

Los movimientos serán botones con nombre accesible, estado disabled en los
límites y eventos de teclado/clic/tacto equivalentes. El diseño no dependerá de
color, sonido, precisión fina ni API externa; la prueba de navegador observará
las acciones visibles desde la entrada normal.

## Risks / Trade-offs

- [Riesgo] Un payload antiguo no tenga todos los metadatos de B01 → Mitigación:
  rechazarlo como actividad de series no transformable o usar el tratamiento
  vigente, sin inventar `gapIndex` ni solución.
- [Riesgo] El foco se pierda al re-renderizar tras mover o fallar → Mitigación:
  conservar una identidad estable del término/control y comprobar foco después
  de cada interacción en Chromium.
- [Riesgo] La transición se dispare dos veces por eventos rápidos → Mitigación:
  fijar el acierto antes de avanzar y hacer idempotente el manejador de
  `Continuar`, con prueba de doble activación.
- [Riesgo] La interfaz de botones ocupe demasiado en 360 px → Mitigación:
  controles compactos, layout responsive y verificación explícita de overflow.

## Migration Plan

No hay migración de datos ni despliegue. Apply modificará únicamente el
renderizado/adaptador y sus pruebas dentro del Change. Verify ejecutará pruebas
unitarias, de contrato y E2E local con red externa bloqueada; la ejecución
posterior a PR1 podrá usar `MULTIPLO_STAGING_URL` mediante `e2e-staging`. El
rollback consiste en revertir el commit candidato si la regresión falla.

## Open Questions

Ninguna: el issue fija la fuente de datos, los controles sin arrastre, la
conservación del intento y la separación respecto de B01.
