# Design

## Context

La aplicación es HTML/CSS/JS sin framework y ya separa catálogo de Mundo 1, agrupaciones, motor de ronda, progresión, guía Fola y pruebas Puppeteer locales. La ronda clásica y `multiplo_progression_v1` son contratos existentes; este Change añade una práctica opcional y debe conservarlos. La motivación y los límites de producto están en `proposal.md`.

## Goals / Non-Goals

**Goals:**

- Añadir una capacidad local reutilizable para describir, generar, validar, presentar y evaluar los tres tipos de minijuego.
- Hacer la generación reproducible mediante una fuente de aleatoriedad inyectable, con regeneración determinista cuando no haya distractores válidos.
- Mantener evidencia de práctica separada del historial y de la progresión evaluable, tolerando almacenamiento ausente o corrupto.
- Integrar la navegación y la vista opcional con los controles responsive, la guía textual/Fola y los assets existentes.
- Probar matemáticas, unicidad, límites, semillas, aislamiento y flujo de navegador local; incluir regresión explícita de la ronda clásica.

**Non-Goals:**

- No cambiar la forma de generar, puntuar o desbloquear la ronda clásica.
- No añadir pistas progresivas (#14), feedback enriquecido (#15), semillas de la ronda (#16), sesiones recuperables (#17), retos (#18) ni adaptación (#19).
- No añadir servidor, sincronización, métricas nuevas, cuentas, datos infantiles reales, audio, framework o dependencia externa.
- No cambiar Pages, DNS, proxy, base path, workflows, backend de métricas ni otros repositorios.

## Decisions

### Un modelo de actividad local con validación por tipo

Se representará cada práctica con un tipo (`repeated-sum`, `skip-counting` o `arithmetic-pattern`), objetivo, dificultad, términos, índice del hueco, respuesta, alternativas, explicación y semilla. Cada constructor validará sus invariantes antes de devolver una actividad; la validación común comprobará enteros, rango 1–100, tres alternativas distintas y una sola correcta.

Esto se elige sobre plantillas embebidas en la UI porque permite probar el catálogo completo y mantener la presentación independiente del contenido. No se usará un generador genérico que pueda producir datos insuficientes: cada tipo tendrá reglas explícitas de suficiencia y unicidad.

### Aleatoriedad inyectable y regeneración acotada

El generador recibirá una fuente pseudoaleatoria local o una semilla normalizada. Se derivarán intentos deterministas para escoger tipo, tamaño, hueco y distractores; si una combinación no admite tres alternativas válidas, se probará la siguiente derivación dentro de un límite fijo y finalmente se lanzará un error controlado de generación, nunca una actividad ambigua.

Se descarta usar `Math.random()` directamente porque impediría reproducir fallos y haría frágil la evidencia de QA. La semilla de esta práctica no modifica la semilla de la ronda clásica.

### Almacenamiento separado y de mejor esfuerzo

La evidencia del primer intento de práctica se guardará bajo una clave versionada propia, por ejemplo `multiplo_optional_practice_v1`, con tipo, semilla, resultado inicial y marca temporal local. Las operaciones de lectura/escritura se envolverán para que `SecurityError`, JSON corrupto o cuota agotada no bloqueen la actividad. No se escribirá en `multiplo_progression_v1`, en los registros de preguntas de ronda ni en colas de sincronización/métricas.

La separación explícita evita que una práctica parezca una pregunta evaluable y permite retirar o migrar su formato sin tocar el progreso durable existente.

### Una superficie opcional reutilizada, no una nueva base de navegación

Se añadirá una entrada de prácticas de Mundo 1 y una vista/estado dedicado dentro del esqueleto existente. El componente presentará consigna, hueco, alternativas, explicación y acciones de reintentar/volver; no creará un quinto estado base ni iniciará una ronda implícitamente. Se reutilizarán `manzana.svg`, estados de la estrella, `guide.speakInstruction()`/texto de respaldo y los estilos de botones y foco existentes.

### Evidencia automatizada proporcional

Se añadirán pruebas unitarias para catálogo, generadores, límites, semillas, distractores, huecos y aislamiento de almacenamiento. Se añadirán pruebas de navegador local con el ejecutor Chromium configurado para abrir la aplicación, recorrer cada tipo, provocar error/reintento/salida, simular fallos de audio/storage y comprobar responsive; se conservarán y ejecutarán las suites de ronda clásica. Las pruebas no navegarán a URLs públicas ni usarán `--remote`.

## Risks / Trade-offs

- **[Riesgo]** Hay pocas combinaciones válidas cerca del límite 100 y con huecos internos. → Validar antes de renderizar, usar catálogo de casos borde y regeneración determinista acotada.
- **[Riesgo]** La UI puede mezclar evidencia opcional con el historial educativo existente. → Usar estado de práctica y clave de almacenamiento independientes; comprobar que el snapshot de progresión no cambia en E2E.
- **[Riesgo]** Una alternativa numéricamente correcta por otra interpretación podría volver ambiguo un patrón. → Generar solo patrones con paso aritmético único y verificar las tres opciones contra la representación completa, no solo contra el último término.
- **[Riesgo]** Fola o storage ausentes podrían dejar una pantalla bloqueada. → Renderizar texto y controles antes de solicitar audio; encapsular cada acceso a recursos y almacenamiento con fallback no bloqueante.
- **[Riesgo]** La actualización documental podría anticipar capacidades futuras. → Modificar únicamente MVP/visión para estos tres minijuegos y mantener explícitamente fuera #14–#19.

## Migration Plan

No hay migración de datos ni despliegue remoto. En Apply se incorporará el nuevo módulo/estado y su clave versionada, se ejecutarán las pruebas locales y se verificará que una instalación con progreso existente conserva `multiplo_progression_v1`. El rollback consiste en retirar la entrada, módulo, pruebas y documentación del Change; no se modifica ningún formato durable existente.

## Open Questions

Ninguna. Las decisiones que cambiarían los contratos (más tipos, adaptación, puntuación o persistencia compartida) quedan fuera y requieren otro Change.
