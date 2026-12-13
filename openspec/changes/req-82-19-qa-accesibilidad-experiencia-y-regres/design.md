# Design

## Context

El Change agrega una capacidad de aceptación sobre contratos ya existentes de aventura, responsive, audio, recuperación, recompensas e internacionalización. La motivación y el alcance están en `proposal.md`; esta capacidad debe producir evidencia local del issue #82 sin editar infraestructura ni convertir documentación histórica en evidencia nueva.

## Goals / Non-Goals

**Goals:**

- Orquestar un recorrido verificable de adulto con fixtures sintéticos desde inicio hasta vestuario.
- Ejecutar checks reales de navegador en Chromium configurado para viewport, foco, teclado, toque simulado y ausencia de overflow.
- Consolidar suites unitarias y E2E de #80/#81 con red externa bloqueada, resultados reproducibles y diagnóstico de audio.
- Mantener una matriz de trazabilidad entre escenarios del delta, comandos y evidencias AI-01–05.

**Non-Goals:**

- No implementar una nueva experiencia educativa, sistema de audio, API, backend, infraestructura o despliegue.
- No navegar producción, Drive, TSV ni la URL pública durante las pruebas.
- No realizar observación infantil, certificación pedagógica, auditoría de los 1.923 MP3 ni matrices lingüísticas de #83–85.

## Decisions

1. **Una capacidad nueva de QA, sin modificar specs históricas.** El delta describe la aceptación transversal y consume los contratos existentes; así se evita copiar requisitos completos de `pedagogical-adventure-qa` o reabrir #80/#81.

2. **Fixtures locales y bloqueo explícito de red.** Los escenarios se ejecutan con mocks y perfiles sintéticos. El ejecutor de navegador configurado realiza navegación, viewport y asincronía; una persona no sustituye esos checks. La observación física posterior queda fuera del gate.

3. **Cobertura equivalente al flujo vigente.** Las pruebas de rondas fijas se inventarían si se conservaran sin adaptación; se mapearán a transiciones, recuperación, audio y recompensas observables del producto actual, documentando el reemplazo.

4. **Audio como diagnóstico no bloqueante.** Se reutilizan resolvers, manifiestos y fixtures locales existentes. Cada error conserva URL/ID/locale/error cuando proceda; la ausencia de clips produce un pendiente explícito y evita certificar la experiencia audible.

5. **Evidencia separada de implementación.** El Change puede aportar pruebas y documentación de QA, pero no declarará implementación, integración, despliegue o cierre del issue sin sus evidencias correspondientes.

## Risks / Trade-offs

- **[Riesgo]** La integración de #81 puede no estar disponible en el worktree candidato. → **Mitigación:** detener la consolidación, registrar el bloqueo y no presentar resultados como aceptación.
- **[Riesgo]** El runtime Chromium disponible puede no cubrir una propiedad física de un dispositivo real. → **Mitigación:** certificar solo checks automatizables y registrar validación física posterior como seguimiento no bloqueante.
- **[Riesgo]** Clips faltantes pueden confundirse con una regresión de navegación. → **Mitigación:** separar estado audible, texto equivalente y continuidad en la evidencia.
- **[Riesgo]** Una suite histórica puede afirmar cobertura que ya no corresponde al flujo. → **Mitigación:** conservar el comportamiento verificable, sustituir el escenario fijo y documentar la equivalencia.

## Migration Plan

No hay migración de datos ni despliegue. Durante Apply se añadirán únicamente checks y artefactos de evidencia dentro del Change; se ejecutarán localmente con red bloqueada. Si un check falla, se conserva el diagnóstico y se corrige dentro del alcance o se registra como bloqueo. El rollback consiste en retirar los cambios del candidato antes del PR, sin tocar infraestructura ni datos persistentes.

## Open Questions

No quedan preguntas que cambien el contrato o el desglose: el estado de integración de #81 y la disponibilidad de clips son resultados verificables durante Apply/Verify, no decisiones de diseño.
