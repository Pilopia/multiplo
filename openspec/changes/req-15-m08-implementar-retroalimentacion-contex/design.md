# Design

## Context

La ronda existente ya dispone de catálogo dirigido `a×b`, cuatro preguntas evaluables, pistas de #14, primer intento, progresión local y guía Fola con fallback textual. El cambio se limita al frontend autónomo de `Pilopia/multiplo` y debe integrarse con ese flujo sin cambiar publicación, API, almacenamiento durable del progreso ni reglas de desbloqueo. Véase `proposal.md` para la motivación y los deltas para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Modelar el episodio de apoyo de una pregunta como estado efímero separado de la evidencia inicial de la ronda.
- Seleccionar explicaciones matemáticas deterministas: representación dirigida, alternativa conmutativa rotulada solo cuando sea válida y fallback textual cuando un distractor no sea representable.
- Habilitar una única práctica equivalente por episodio de dificultad reiterada, con retorno explícito a la pregunta original.
- Reutilizar las superficies de voz/texto, accesibilidad, SVG, audio y controles existentes, con degradación segura.
- Producir pruebas unitarias y E2E locales con observables de UI y regresiones de scoring.

**Non-Goals:**

- No cambiar el catálogo de tablas 1–10, el generador de preguntas, las reglas de dominio/estrellas/desbloqueo ni la secuencia de #14 salvo para consumir su estado ya expuesto.
- No crear un sistema adaptativo general, IA en runtime, backend, telemetría nueva, cuenta, dependencia audiovisual o servicio externo.
- No persistir el apoyo como ronda calificada ni sincronizarlo; no cambiar Pages, base path, DNS, workflows ni otros repositorios.
- No implementar #16–#20 ni #11.

## Decisions

### 1. Estado de apoyo efímero y evidencia de primer intento inmutable

Se conservará la evidencia de la primera respuesta en el estado existente de la pregunta y se añadirá un estado local de apoyo con intentos consecutivos, pistas usadas, estrategia visible y referencia opcional al refuerzo. El estado de apoyo se destruye al cerrar o abandonar el episodio; la evidencia evaluable se envía al cierre sin reinterpretación.

**Alternativa descartada:** guardar cada interacción en progreso o historial. Esto mezclaría práctica con evaluación y añadiría migración/persistencia fuera del alcance.

### 2. Catálogo determinista de representaciones

El motor de feedback recibirá la pareja dirigida, la respuesta elegida y el catálogo disponible. Generará grupos/suma/conteo/arreglo desde cantidades enteras; validará el distractor antes de dibujarlo y usará texto del objetivo si no hay una representación válida. En la retroalimentación del primer error, la comparación de grupos mostrará las agrupaciones sin escribir los totales numéricos de la operación ni del distractor; las estrategias solicitadas posteriormente pueden expresar el objetivo según su escenario. La conmutativa se expondrá como alternativa explícitamente rotulada y no reemplazará la orientación principal.

**Alternativa descartada:** dibujar cualquier número de objetos para explicar la intuición. Podría inventar una representación de un distractor y romper la exactitud matemática.

### 3. Umbral simple para «Otra forma» y refuerzo acotado

Dos errores consecutivos sobre la misma pregunta habilitan la acción opcional. La acción elige una estrategia distinta de la explicación actualmente visible y crea un ejercicio equivalente determinista distinto; un identificador efímero impide repetir indefinidamente el mismo refuerzo. Al regresar, la vista conserva el estado original y el motor sigue en la misma pregunta.

**Alternativa descartada:** adaptación libre por historial o dificultad. Pertenece a #19 y haría ambiguos los criterios de evaluación de este Change.

### 4. Voz como efecto no bloqueante sobre un texto canónico

Los mensajes breves se definirán como contenido textual canónico y la guía Fola intentará reproducir únicamente un clip autorizado si existe. Fallos, silencio, cancelación o almacenamiento bloqueado no impedirán renderizar controles ni avanzar.

**Alternativa descartada:** exigir un nuevo paquete de audio. Contradice la reutilización de recursos y convertiría una mejora pedagógica en una dependencia de distribución.

### 5. QA local observable

Las pruebas unitarias cubrirán selección de representación, validación de distractores, contador de intentos y aislamiento de resultados. Las pruebas de navegador usarán el Chromium local configurado, datos sintéticos, un fixture de audio/storage degradado y aserciones de texto, roles, navegación y responsive. Se añadirá la cobertura a los scripts existentes sin navegación pública.

## Risks / Trade-offs

- **[Riesgo]** El estado actual de la pregunta puede estar distribuido entre controlador y DOM. → **Mitigación:** inventariar escritores/lectores antes de cambiarlo, centralizar la transición de apoyo y verificar retorno con E2E.
- **[Riesgo]** Un clip Fola puede no existir para cada mensaje nuevo. → **Mitigación:** texto canónico obligatorio y routing opcional a un clip autorizado ya disponible; no inventar audios.
- **[Riesgo]** La conmutativa puede confundirse con el objetivo dirigido. → **Mitigación:** mantener la representación principal `a` grupos de `b` y rotular la alternativa con su orientación completa.
- **[Riesgo]** El refuerzo puede entrar accidentalmente en el cierre de ronda. → **Mitigación:** separar tipos de actividad, probar que no aumenta el contador de preguntas ni las métricas, y repetir la suite completa después de retirar cualquier ruta duplicada.
- **[Riesgo]** `localStorage` o audio fallan en navegador automatizado. → **Mitigación:** tratar ambos como capacidades opcionales y probar fallback explícito; la sesión continúa en memoria.

## Migration Plan

No hay migración de datos ni cambio de contrato externo. En Apply se añadirá el estado efímero con valores por defecto para rondas existentes, se conectarán las vistas y se incorporarán pruebas. El rollback consiste en retirar la ruta de feedback contextual y sus pruebas nuevas, conservando las claves y estructuras de progreso existentes; antes de retirar código se verificará que no queden callers ni listeners huérfanos.

## Open Questions

No quedan preguntas abiertas que cambien el contrato, el diseño o las tareas. La elección exacta de clips Fola se resolverá durante Apply mediante el catálogo versionado existente y, si no hay clip específico, se usará el fallback textual definido.
