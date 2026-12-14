# Proposal

## Why

La Aventura ya permite ordenar series y redistribuir agrupaciones mediante
controles equivalentes, pero no ofrece una interacción de arrastre que llegue
al mismo estado y validador. El Request #145 cierra los hallazgos
H-INTERACCIONES-01 y H-PED-03 para que el arrastre sea una alternativa
opcional, sin retirar los botones ni cambiar el progreso ante un gesto
cancelado o un destino inválido.

## What Changes

- Añadir arrastre para reordenar los términos de una serie desde la entrada
  normal de Aventura, compartiendo el estado, la comprobación y la transición
  con los botones de mover.
- Añadir arrastre para trasladar un objeto entre agrupaciones, compartiendo el
  estado y el validador con los controles existentes de mover/trasladar.
- Mantener visibles y operables las alternativas de teclado y toque/clic; el
  arrastre no será obligatorio ni sustituirá controles táctiles o semánticos.
- Cancelar un arrastre, soltar fuera de un destino válido o completar un gesto
  inválido no cambiará el orden/agrupación confirmados ni el progreso.
- Añadir pruebas negativas y positivas, E2E de navegador desde la entrada
  normal, soporte de `MULTIPLO_STAGING_URL` para CI posterior a PR1 y capturas
  o clip local del recorrido, con red externa bloqueada.

## Capabilities

### New Capabilities

<!-- No se introduce una capacidad nueva; el cambio modifica contratos existentes. -->

### Modified Capabilities

- `optional-sums-patterns-practice`: ampliar las interacciones de ordenar series
  y redistribuir agrupaciones con arrastre opcional y resultados equivalentes a
  los controles existentes.
- `question-round-engine`: conservar una única validación y transición para
  las rutas de arrastre y de controles, incluyendo cancelación y destino
  inválido sin mutación.
- `qa-accessibility-experience-regressions`: cubrir desde navegador real las
  rutas de teclado, toque/clic y arrastre, sus límites y la regresión negativa.

## Impact

- Código previsto: adaptadores/renderizadores de tarjetas de series y
  agrupaciones, gestión de eventos de puntero/arrastre, estado de interacción,
  validación compartida y estilos o atributos accesibles estrictamente
  necesarios.
- Dependencias de implementación: Requests #138 y #139, que proporcionan las
  tarjetas, estados y validadores existentes.
- Pruebas: unitarias/contractuales y Chromium/Puppeteer desde la entrada normal
  del juego, con datos sintéticos, servidor local y red externa bloqueada;
  preparación para `e2e-staging` sin ejecutar staging antes de PR1.
- No se modifican catálogo, progreso, persistencia, APIs, backend,
  infraestructura, Pages, DNS, workflows, publicación, staging ni otros
  repositorios.
