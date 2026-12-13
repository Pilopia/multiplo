# Design

## Context

El Request #84 establece el patrón de QA lingüística por locale y deja fixtures, manifiestos y recursos locales reutilizables. Este Change especializa ese patrón para `en-US` dentro de `qa-accessibility-experience-regressions`; no modifica la aplicación, el inventario aprobado ni el transporte de audio.

## Goals / Non-Goals

**Goals:**

- Obtener una matriz observable y un dictamen aislado para `en-US`.
- Hacer reproducibles mezcla de locales, claves/parámetros faltantes, fallos de audio/red, accesibilidad y responsive.
- Conservar trazabilidad de #84, del fragmento de #61 y de cada resultado local.

**Non-Goals:**

- Repetir QA de `es-419` o `pt-BR`, auditar el inventario de 1.923 MP3 o verificar transporte/integridad delegado a #75–78.
- Crear o modificar funcionalidades de producto, catálogos, infraestructura, API, publicación o persistencia.
- Usar red pública, datos infantiles reales, TTS/STT, despliegue o validación física como gate de este Change.

## Decisions

1. **Reutilizar el protocolo y fixtures de #84 filtrando `en-US`.** Mantiene una única definición de matriz y evita que el resultado inglés dependa de repetir resultados de otros locales. Se descarta crear un inventario paralelo o reimportar recursos.
2. **Separar contrato unitario y recorrido de navegador.** Fixtures sintéticos cubrirán claves, parámetros, mezcla, diagnóstico y dependencia; Chromium local cubrirá el comportamiento observable con red bloqueada y viewports definidos. Se descarta pedir al operador humano comprobaciones automatizables de navegador.
3. **Fallar cerrado ante mezcla, locale incorrecto o red.** Un recurso cruzado o una solicitud externa genera evidencia de fallo, conserva el texto accesible y no activa fallback silencioso. Se descarta corregir manifiestos o datos durante la QA.
4. **Emitir un único resultado inglés independiente.** El informe distingue `APTO`/`NO APTO`, resultados no ejecutados y bloqueos, sin inferir aptitud a partir de #83/#84 ni de la existencia de documentación.

## Risks / Trade-offs

- [Riesgo] #84 no está integrado en el candidato → [Mitigación] precondición explícita y bloqueo FIFO sin dictamen.
- [Riesgo] Un fixture `en-US` referencia por error otro locale → [Mitigación] casos negativos que validen clave, ID, locale y parámetros antes del E2E.
- [Riesgo] Un clip ausente se interpreta como fallo de juego → [Mitigación] comprobar por separado texto, foco, navegación y continuidad, con diagnóstico completo.
- [Riesgo] El informe sobredeclara cobertura → [Mitigación] exigir comandos, códigos de salida, viewports, fixtures, casos no ejecutados y dictamen basado en evidencia.
