# Design

## Context

La línea base es un frontend estático HTML/CSS/JavaScript con catálogo de Mundo 1, actividades de agrupación y práctica, generador determinista, feedback contextual, checkpoints de sesión, progresión local y guía Fola/texto. El Change compone esas capacidades para una superficie opcional, sin ampliar los contratos de ronda o dominio. La propuesta define el valor y `specs/optional-transition-challenges/spec.md` define el contrato observable.

El censo de responsabilidades relevante es:

- `js/world-catalog.js` y `js/app.js`: catálogo, estados de navegación y puntos de entrada/salida.
- `js/aprende.js`, `js/question-engine.js` y el motor de agrupaciones: representación dirigida, preguntas y operaciones existentes.
- `js/deterministic-activity.js` o el módulo equivalente: semillas, versiones y planes reproducibles.
- `js/session-recovery.js` o el módulo equivalente: checkpoint y recuperación local de la sesión.
- `js/progression.js` y `js/learning-history.js`: estrellas, rondas, factores, dominio y desbloqueos; son writers que el reto no debe invocar.
- `js/star-guide.js`, `js/fola-catalog.js`, `css/styles.css`, `index.html` y `assets/`: voz, texto, accesibilidad y presentación.
- `tests/*.test.js` y las suites E2E declaradas: evidencia unitaria y observable con Chromium local.

No se modifican Pages, DNS, proxy, base path, workflows, API, Worker/D1, métricas, repositorios externos ni sitios históricos. No se añade persistencia remota ni tratamiento real de datos infantiles.

## Goals / Non-Goals

**Goals:**

- Crear un coordinador de reto que componga actividades habilitadas y exponga un contrato efímero/separado del motor evaluable.
- Hacer que el plan, la demostración y el checkpoint sean reproducibles y resistentes a recarga, salida, ayuda, errores y almacenamiento defectuoso.
- Reutilizar la semántica dirigida `a×b`, representación visual, guía Fola/texto, controles accesibles y límites del catálogo.
- Garantizar por pruebas la invariancia de estrellas, rondas, dominio, desbloqueos y progreso ante cualquier resultado del reto.
- Mantener el flujo opcional en las superficies existentes, sin crear una quinta pregunta ni una tabla 11.

**Non-Goals:**

- No cambiar umbrales de dominio, el primer intento, el repaso, las estrellas o la persistencia del progreso existente.
- No añadir mundos, tablas, objetivos ejecutables futuros, temporizadores, castigos, ranking, cuentas, backend, telemetría nueva, IA ni dependencias de audio.
- No convertir la demostración en dominio ni el reto en requisito de avance.
- No sustituir los motores de agrupación, preguntas, generación, feedback, recuperación o voz ya existentes ni duplicar sus reglas.

## Decisions

### 1. Un coordinador de reto separado del motor evaluable

El reto tendrá un modelo de estado propio: identidad reproducible, objetivo actual, actividades de transición, índice, respuestas, ayudas y resultado separado. `app.js` lo abrirá desde el cierre/estado de avance y recibirá una salida explícita de omisión, abandono o finalización. La salida no llamará a los writers de estrellas, rondas, factores o desbloqueos.

**Alternativa considerada:** añadir el reto como una quinta actividad de `question-engine.js`. Se rechaza porque contaminaría primer intento, estrellas, repaso y dominio, contradiciendo el contrato de la ronda.

### 2. Composición mediante contratos existentes

El plan solicitará al catálogo únicamente conceptos habilitados y delegará cálculo, agrupaciones, patrones, conteo, operaciones, feedback y narración a los motores existentes. El coordinador podrá ordenar o seleccionar actividades, pero no duplicará sus reglas matemáticas ni sus textos de Fola.

**Alternativa considerada:** crear un generador paralelo específico para transición. Se rechaza por riesgo de divergencia matemática, duplicación de distractores y variación no reproducible.

### 3. Determinismo y checkpoint como datos separados

La identidad del reto persistirá junto al checkpoint de sesión recuperable, con semilla, versión, configuración, objetivo y plan. El registro de transición se almacenará bajo una clave/estructura propia y no se mezclará con `multiplo_progression_v1`, historial de rondas ni evidencia de dominio. Si el almacenamiento falla, el estado en memoria permitirá continuar.

**Alternativa considerada:** guardar el reto como una ronda clásica. Se rechaza porque haría indistinguibles la evidencia voluntaria y la evaluable y podría modificar los umbrales por accidente.

### 4. Demostración contextual explícita

La demostración será una fase informativa del reto, con texto y representación dirigida del siguiente objetivo cuando el catálogo lo permita. Su finalización producirá solo evidencia de demostración; no escribirá dominio ni desbloqueo. Para tabla 10, el catálogo no resolverá un nivel posterior ni presentará tabla 11.

**Alternativa considerada:** marcar el siguiente objetivo como visto/dominado al mostrarlo. Se rechaza porque ver una explicación no es evidencia de dominio.

### 5. Accesibilidad y evidencia de navegador

La UI usará acciones semánticas equivalentes para toque, clic y teclado, foco visible y texto accesible. La voz será auxiliar y toda instrucción tendrá fallback. Las pruebas unitarias cubrirán determinismo, composición, límites y aislamiento; E2E observará oferta, omisión, ayuda, errores, recarga, demostración, tabla 10, responsive y fallos simulados de audio/almacenamiento con el Chromium configurado.

**Alternativa considerada:** dejar la interacción y responsive a validación humana. Se rechaza porque el ejecutor de navegador local ya está disponible y estos comportamientos son automatizables; las comprobaciones físicas posteriores no bloquean la evidencia automatizada.

### 6. Retiro seguro

Antes de retirar cualquier ruta, Apply deberá inventariar callers y writers. Solo se retirará código duplicado que quede demostrado como superseded por el coordinador del reto; se conservarán las rutas clásicas de Aprende, ronda y recuperación. Tras cualquier retiro se repetirán las pruebas unitarias y E2E pertinentes.

## Risks / Trade-offs

- **[Riesgo]** La composición de cuatro tipos de actividad puede producir retos repetitivos o demasiado largos. → Limitar el plan a una duración breve, variar con semilla y probar que no duplica actividades cuando el catálogo ofrece alternativas.
- **[Riesgo]** Un callback de cierre podría escribir progreso por reutilización accidental. → Usar un resultado de transición tipado/separado, pruebas de snapshot antes/después y revisión de todos los callers/writers.
- **[Riesgo]** Recuperar un plan parcialmente persistido puede dejar datos incompletos. → Validar versión, semilla, objetivo e índice; descartar solo el checkpoint inválido y continuar en memoria sin tocar progreso clásico.
- **[Riesgo]** El siguiente objetivo puede no existir o estar fuera de los límites. → Consultar únicamente el catálogo habilitado y tratar tabla 10 como frontera explícita.
- **[Riesgo]** Audio o viewport pequeño pueden ocultar una acción. → Mantener texto, controles grandes, foco y layout responsive; cubrir fallback y viewports estrechos en E2E.

## Migration Plan

1. Implementar el modelo y contrato de transición aislado, usando fixtures sintéticos y catálogos habilitados.
2. Integrar la oferta desde las superficies existentes, la demostración contextual y las acciones de omitir/reanudar/salir.
3. Añadir checkpoint separado y pruebas de invariancia antes/después; verificar que no se escriben estrellas, rondas ni dominio.
4. Añadir tests unitarios y E2E al tooling declarado; ejecutar preparación Fola, build Pages y suites locales según las tareas, registrando resultados reales.
5. Actualizar UX, aprendizaje, decisiones y trazabilidad solo con el comportamiento implementado; validar OpenSpec antes de archivar.
6. Rollback: retirar la entrada opcional y el coordinador del reto; conservar el flujo clásico. No requiere migración destructiva porque el checkpoint nuevo es versionado y aislado.

## Open Questions

No quedan preguntas abiertas que cambien el contrato, el enfoque o el desglose. Los nombres finales de selectores y la ubicación exacta de funciones pueden decidirse durante Apply mientras preserven las interfaces observables y los límites descritos.
