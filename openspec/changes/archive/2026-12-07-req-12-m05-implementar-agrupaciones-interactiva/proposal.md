# Proposal

## Why

Mundo 1 ya muestra grupos, suma repetida y producto, pero todavía no ofrece un espacio manipulable para que el niño construya, compare y corrija agrupaciones iguales o arreglos rectangulares por sí mismo. El issue #12 aporta esa práctica opcional ahora que el catálogo extensible de #10 está disponible, sin convertir la exploración en una ronda evaluable ni alterar la progresión vigente.

## What Changes

- Añadir a Mundo 1 una actividad de práctica opcional para construir objetivos `a×b` con `a` grupos de `b` elementos, incluyendo arreglos rectangulares y orientación explícita por filas o columnas.
- Permitir configurar y ajustar objetivos y construcciones dentro de los límites 1–10; calcular desde el estado real el total, la suma repetida y la representación dirigida.
- Ofrecer controles equivalentes de toque, ratón y teclado, con selección o controles `+/-`; el arrastre será opcional y no obligatorio.
- Comprobar que una solución tiene exactamente grupos iguales y orientar al niño cuando el total coincide pero los grupos son desiguales, sin presentar una respuesta incorrecta como correcta.
- Permitir cambiar explícitamente entre `3×2` y `2×3` conservando el total y haciendo visible que cambia la orientación, sin mutar silenciosamente el objetivo original.
- Mantener la práctica fuera de las cuatro preguntas evaluables: no otorgará estrellas, no modificará métricas, desbloqueos ni contadores de la ronda clásica, y podrá reiniciarse o abandonarse sin penalización.
- Reutilizar la manzana SVG, el motor de voz/Fola y el texto de respaldo existentes; ningún audio nuevo, servicio externo, backend, framework pesado o IA en runtime.
- Preservar las reglas de tablas 1–10, primer intento, repaso, estrellas 0–4, dominio, desbloqueos no regresivos y ausencia de tabla 11.
- Incorporar Gherkin en español, trazabilidad y pruebas unitarias y de navegador locales para `3×2`/`2×3`, grupos desiguales con total seis, límites `1×1`/`10×10`, navegación, teclado y fallback de voz.
- Actualizar en el mismo Change los documentos normativos afectados (`docs/USER_EXPERIENCE.md`, `docs/LEARNING_MODEL.md`, `docs/DECISIONS.md` y la trazabilidad) sin alterar publicación, Pages, DNS, base path, workflows, otros repositorios ni sitios históricos.

## Capabilities

### New Capabilities

- `interactive-grouping-practice`: práctica manipulable y no evaluable para construir agrupaciones iguales y arreglos rectangulares, con límites, orientación explícita, comprobación matemática, accesibilidad y aislamiento del progreso.

### Modified Capabilities

- `visual-group-multiplication-learning`: la demostración y sus recursos visuales se reutilizan como base de la práctica, preservando la convención dirigida `a×b` y la correspondencia entre grupos, suma y producto.
- `question-round-engine`: la nueva práctica debe permanecer fuera de la secuencia de una demostración más cuatro preguntas y no contaminar la evaluación, el repaso ni los factores de dominio.
- `level-progression-local-persistence`: entrar, reiniciar o abandonar la práctica no cambia estrellas, métricas, niveles abiertos ni desbloqueos.
- `star-guide-voice-text`: las frases de guía de la práctica deben conservar texto de respaldo y degradación no bloqueante cuando falle audio o almacenamiento.
- `web-base-responsive-pwa`: conserva las cuatro vistas base aprobadas y añade la superficie opcional de práctica como vista alcanzable desde Mundo 1, sin convertirla en una quinta vista base ni en una pantalla no aprobada.

## Impact

- **Producto/UI:** Mundo 1, navegación de práctica, controles accesibles, renderizado de grupos/arreglos y estados de comprobación responsive.
- **Reglas de aprendizaje:** nuevo estado efímero de construcción aislado de la ronda clásica; no se añaden tablas, preguntas ni vías de puntuación.
- **Recursos:** reutilización de `assets/objects/manzana.svg`, recursos locales de Fola y motor existente; no se incorporan binarios ni dependencias nuevas.
- **Pruebas:** ampliar tests del motor y E2E local con Chromium configurado, incluyendo evidencia observable de interacción de navegador; no se harán llamadas públicas ni despliegues remotos.
- **Documentación/trazabilidad:** actualizar contratos de UX, aprendizaje y decisiones para la excepción manipulable y mapear cada escenario del Request #12 a implementación y prueba.
- **Infraestructura:** sin cambios de hosting, API, Pages, DNS, proxy, base path, workflows, backend, almacenamiento remoto o repositorios externos.
