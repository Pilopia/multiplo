# Proposal

## Why

El issue 80 necesita comprobar que la aventura integrada conserva valor pedagógico observable cuando cambia de fase, adapta selección y permite continuar sin menús obligatorios. La línea base ya define la aventura y sus motores; ahora hace falta una QA local, reproducible y acotada que compare perfiles y ciclos con evidencia suficiente para corregir defectos del recorrido sin presentarla como certificación de aprendizaje.

## What Changes

- Añadir una capacidad de QA pedagógica local para recorrer la aventura con los perfiles sintéticos `principiante`, `dificultad repetida`, `autónomo` y `regreso`.
- Cubrir tres ciclos, dos perfiles con el mismo objetivo, variedad real de familias y mecánicas, repaso, fases, retos contextuales omitibles y un flujo sin menús obligatorios.
- Registrar para cada selección las semillas reproducibles y las trazas de fase, objetivo, razón, mecánica y dificultad, de modo que puedan compararse rutas entre ciclos y perfiles.
- Verificar que omitir un reto contextual permite continuar sin penalización ni bloqueo.
- Ejecutar la QA solo después de integrar el PR del issue 79 y mantener el orden FIFO de esta cadena; sustituir únicamente el fragmento correspondiente del issue 56, sin reabrir el issue 53 ni ejecutar el issue 56 completo o incrementos posteriores.
- Entregar pruebas y evidencia reproducibles con mocks, datos sintéticos y red externa bloqueada; registrar bloqueos concretos y no declarar trabajo no realizado.
- Mantener el texto equivalente y el juego funcional ante audio ausente, sin recontar ni reabrir la aprobación del inventario de audio ni producir recursos.

## Capabilities

### New Capabilities

- `pedagogical-adventure-qa`: Define la QA pedagógica reproducible de la aventura continua, sus perfiles sintéticos, trazas, comparaciones, omisión de retos, límites de alcance y evidencia de entrega.

### Modified Capabilities

- Ninguna. La aventura continua, la adaptación, el audio y la internacionalización ya tienen contratos de comportamiento; este Change añade el contrato de validación de este issue sin modificar sus requisitos de producto.

## Impact

- Afecta principalmente fixtures/perfiles sintéticos, harness de QA, pruebas unitarias/integración y comprobaciones E2E locales del recorrido; no anticipa cambios de runtime fuera de defectos demostrados por este alcance.
- Usa los contratos existentes de `adventure-continuous-orchestration`, `deterministic-adaptive-practice`, `session-recovery-orchestration`, `narration-audio-player` e `internationalization-contract` como superficie bajo prueba.
- No cambia API, backend, base de datos, infraestructura, publicación, Pages, DNS, workflows, otros repositorios ni mini me; no despliega ni usa datos infantiles reales o llamadas públicas.
- La entrega requiere trazabilidad al issue 80 y al contrato AI-06, comandos y resultados reales, y un PR por issue. La observación infantil real posterior y cualquier certificación de aprendizaje quedan fuera de este Change.
