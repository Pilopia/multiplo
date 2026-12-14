# Design

## Context

La entrada normal de Aventura ya dispone de tarjetas de series y agrupaciones
implementadas por #138 y #139, con controles de teclado/toque/clic y
validadores propios. Este Change agrega una segunda forma de iniciar la misma
mutación lógica: el gesto de arrastre. Los requisitos y escenarios del delta
son la fuente de comportamiento observable; el diseño conserva la separación
entre práctica no evaluable y progreso.

## Goals / Non-Goals

**Goals:**

- Representar el arrastre como una interacción transitoria que solo confirma
  cambios al soltar en un destino válido.
- Reutilizar el mismo comando de reordenación o traslado, estado de respuesta,
  validador, feedback y transición que usan los controles alternativos.
- Mantener foco, nombres accesibles, límites y operación completa sin arrastre.
- Probar el recorrido real en Chromium, incluidos error, cancelación, éxito,
  equivalencia y evidencia visual local.

**Non-Goals:**

- No sustituir botones, controles de teclado o controles táctiles, ni exigir
  precisión fina, velocidad o coordinación para avanzar.
- No cambiar generadores, payloads, reglas matemáticas, progreso, persistencia,
  catálogo, audio, APIs, backend o infraestructura.
- No usar una llamada interna de función para simular las acciones del niño en
  E2E ni ejecutar staging antes de PR1.

## Decisions

### Un único comando lógico por tarjeta

El adaptador de cada tarjeta mantendrá una operación semántica ya usada por sus
controles: reordenar un término o trasladar un objeto. Los eventos de puntero
solo identificarán el elemento y el destino; al completar el gesto invocarán
esa operación con los mismos datos que el botón equivalente. Así el validador,
feedback y transición no pueden divergir por modalidad.

Alternativa descartada: implementar una segunda validación específica del
arrastre. Duplicaría reglas y permitiría que una ruta aceptara un estado que la
otra rechaza.

### Estado transitorio separado del estado confirmado

Al iniciar un gesto se conservarán el elemento original y el estado confirmado.
El movimiento visual durante el gesto será provisional. Solo un `drop` que
resuelva a un destino válido commitirá la operación; cancelación, salida del
área o destino incompatible descartarán el estado provisional y dejarán el
DOM y el progreso como estaban.

Alternativa descartada: mover inmediatamente al iniciar el arrastre y revertir
después. Esa estrategia puede perder objetos, registrar mutaciones parciales o
duplicar comprobaciones cuando el gesto sale de la tarjeta.

### Controles alternativos como contrato de accesibilidad

Los botones actuales seguirán siendo la ruta de teclado y toque/clic, con foco,
texto y estados de límite visibles. El arrastre se añadirá como mejora
progresiva y no será la única fuente de eventos ni de información.

### E2E desde la entrada normal y red bloqueada

La suite de navegador abrirá la aplicación como un niño, localizará tarjetas y
controles por superficie visible/accesible, ejecutará arrastres reales del
navegador y comparará después teclado y toque/clic. Guardará capturas o un clip
local y rechazará solicitudes externas. La misma suite podrá leer
`MULTIPLO_STAGING_URL` en `e2e-staging`, pero no requerirá la dirección LAN
previa a PR1.

## Risks / Trade-offs

- [Riesgo] La geometría de un destino puede ser inestable en 360 px →
  [Mitigación] usar destinos visibles con área suficiente, probar 360 px y
  escritorio y verificar overflow.
- [Riesgo] Un `pointercancel` o salida de ventana deja estado provisional →
  [Mitigación] centralizar cancelación y limpiar siempre el gesto sin llamar al
  validador ni a writers de progreso.
- [Riesgo] Eventos de soltar y Continuar duplican transición → [Mitigación]
  fijar el resultado antes del avance y hacer idempotente la transición,
  cubriéndolo con el caso positivo E2E.
- [Riesgo] Drag and drop nativo y toque no se comportan igual → [Mitigación]
  mantener una ruta de puntero compatible con mouse/touch y comprobar siempre
  la alternativa de controles sin arrastre.

## Migration Plan

No hay migración de datos ni despliegue. Apply modificará únicamente las
tarjetas, la interacción compartida y las pruebas dentro del Change. Verify
ejecutará unitarias, contrato y E2E local con red externa bloqueada, registrará
comandos, resultados y artefactos visuales, y dejará preparada la variable de
staging para CI posterior a PR1. El rollback consiste en revertir el candidato;
no se cambia ningún formato persistido.

## Open Questions

Ninguna: el Request fija la equivalencia, la conservación de controles y el
tratamiento de gestos cancelados o fuera de destino.
