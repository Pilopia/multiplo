# Proposal

## Why

El Request #137 dejó en el catálogo payloads válidos para series ascendentes,
descendentes y con hueco interior, pero la tarjeta de Aventura todavía no
materializa todas esas variantes: puede fijar implícitamente el hueco, no ofrece
una interacción para ordenar una serie descendente y debe conservar el intento
erróneo para que el niño lo corrija. Este cambio implementa la mecánica visible
dependiente del payload y cierra los hallazgos H-PED-01 y H-PED-03 sin introducir
arrastre.

## What Changes

- Renderizar en la tarjeta de juego las series ascendentes y de hueco interior
  con el índice de hueco que entrega el payload, mostrando opciones con una sola
  solución válida.
- Exponer la variante descendente desordenada como términos reordenables
  mediante controles semánticos de mover izquierda/derecha o arriba/abajo,
  operables por teclado y toque; el arrastre queda fuera de alcance.
- Reutilizar el estado de respuesta, el foco visible y la región de feedback de
  la tarjeta existente, sin reiniciar el intento al fallar y sin permitir
  avanzar hasta una comprobación correcta.
- Validar la serie completa contra la dirección y el paso firmado del payload,
  sin asumir `gapIndex = 1`, sin aceptar orden parcial y sin cambiar el contrato
  del catálogo de B01.
- Añadir una prueba negativa que reproduzca el fallo previo y una positiva para
  completar huecos y ordenar una serie descendente desde la entrada normal de
  juego, con evidencia E2E local y red externa bloqueada.

## Capabilities

### New Capabilities

<!-- No se introduce una familia nueva; se amplía una capacidad existente. -->

### Modified Capabilities

- `optional-sums-patterns-practice`: cambiar el comportamiento observable de
  completar y ordenar series para consumir el hueco, la dirección, la solución
  y el paso firmado reales del payload.
- `question-round-engine`: precisar la tarjeta de juego, el estado de respuesta,
  el foco, la conservación del intento erróneo y el avance único para las
  actividades de series.
- `qa-accessibility-experience-regressions`: añadir cobertura local de controles
  de reordenamiento por teclado/toque, sin arrastre, y del recorrido visible
  completo con estados negativo y positivo.

## Impact

- Código previsto: adaptador/renderizador de tarjetas de aventura, validación de
  respuestas y estilos o etiquetas accesibles estrictamente necesarios; pruebas
  unitarias/contractuales y E2E Chromium/Puppeteer del recorrido normal.
- Dependencia de implementación: Request #137 (B01), que proporciona payloads
  diferenciados y metadatos de hueco, dirección y paso firmado.
- No se modifican APIs, persistencia, catálogo de patrones, infraestructura,
  Pages, DNS, workflows, API común, publicación ni staging; no se añade
  dependencia de arrastre.
- La validación será local, determinista, con datos sintéticos y red externa
  bloqueada. El soporte `MULTIPLO_STAGING_URL` quedará preparado para CI
  posterior al PR1, sin exigir ni ejecutar staging antes de PR1.
