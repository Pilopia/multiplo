# Design

## Context

La línea base es un frontend estático HTML/CSS/JavaScript con catálogo de Mundo 1, motor de preguntas, demostración Aprende, progreso local y guía Fola/texto. El Change añade una superficie de práctica opcional aprobada dentro de la navegación de Mundo 1, sin crear un segundo motor matemático ni una ruta de persistencia evaluable. La motivación y los contratos observables están en `proposal.md` y en las deltas de `specs/`.

El censo inicial de responsabilidades es:

- `js/world-catalog.js` y `js/app.js`: catálogo, navegación y composición de vistas de Mundo 1.
- `js/aprende.js`: representación existente de grupos, suma repetida, orientación y manzanas.
- `js/question-engine.js`: generación y evaluación de las cuatro preguntas, primer intento y repaso.
- `js/progression.js` y `js/learning-history.js`: estrellas, dominio, desbloqueos y persistencia local.
- `js/star-guide.js`, `js/fola-catalog.js` y recursos bajo `assets/`: audio local y fallback textual.
- `css/styles.css`, `index.html` y `tests/*`: superficie responsive y harness unitario/E2E existente.

No se modifica la publicación, Pages, DNS, API, Workers, métricas remotas, almacenamiento duradero del backend ni otros repositorios. Las pruebas usan datos sintéticos y navegador local.

## Goals / Non-Goals

**Goals:**

- Añadir un estado de práctica explícito y efímero que permita construir, ajustar, comprobar, reiniciar y abandonar agrupaciones.
- Reutilizar la convención matemática, renderizado de manzanas y guía de voz/texto ya existentes.
- Mantener un límite claro entre práctica y ronda: las cuatro preguntas, estrellas, repaso, factores de dominio y desbloqueos seguirán recibiendo datos únicamente del motor evaluable.
- Hacer equivalentes toque, ratón y teclado, con foco visible, botones accesibles y sin dependencia de arrastre.
- Probar reglas puras y flujo observable en Chromium con casos positivos, negativos, límites, navegación y fallo de audio/almacenamiento.
- Registrar reuse/modify/retire: reutilizar `aprende.js`, catálogo, guía y progreso; modificar composición UI y estilos; no retirar rutas existentes salvo que una ruta duplicada quede demostrablemente sustituida por el mismo Change.

**Non-Goals:**

- No convertir la práctica en una quinta actividad evaluable ni otorgar estrellas.
- No añadir tablas, niveles, retos, pistas, semillas, sesiones recuperables, adaptación ni minijuegos de issues posteriores.
- No introducir drag-and-drop obligatorio, framework, backend, IA, audio nuevo, telemetría nueva ni llamada remota.
- No cambiar la convención dirigida `a×b`, los umbrales de progreso, la migración local, la URL pública o la configuración de despliegue.

## Decisions

### 1. Estado de construcción separado del estado de ronda

La práctica tendrá un modelo de estado local en memoria con objetivo dirigido, orientación, lista de grupos y modo de interacción. La comprobación será una función pura que derive `groupCount`, tamaños, total, suma repetida y validez exacta. La navegación la expondrá como superficie opcional alcanzable desde Mundo 1 y entregará un resultado de práctica separado o ninguno al volver; no llamará a los cierres de ronda ni a los escritores de progreso. Se mantienen las cuatro vistas base aprobadas —inicio/niveles, aprende, juego y fin de ronda—; la práctica no crea una quinta vista base ni una pantalla independiente fuera de ese flujo.

**Alternativa considerada:** reutilizar el objeto de respuesta de `question-engine.js`. Se rechaza porque haría posible contaminar primer intento, repaso o dominio y confundiría una exploración con una pregunta evaluable.

### 2. Un único renderer matemático con orientación declarada

Se reutilizará la representación existente de Aprende mediante una entrada de cantidades y una etiqueta explícita de filas/columnas. La orientación conmutada será una acción visible que produce una nueva vista (`a` filas de `b` o `b` filas de `a`) y conserva el total; no se normalizarán factores en silencio.

**Alternativa considerada:** representar siempre un rectángulo CSS y deducir factores por ancho/alto. Se rechaza porque oculta la convención dirigida y hace ambiguo el caso `3×2` frente a `2×3`.

### 3. Controles por acciones semánticas, no por drag-and-drop

Los controles visibles modificarán grupos y elementos con botones accesibles y selección de grupo, además de eventos de teclado equivalentes. Si se ofrece arrastre como mejora visual, será una capa opcional que emite las mismas acciones; el contrato no dependerá de eventos de puntero ni de una biblioteca.

**Alternativa considerada:** hacer del arrastre la interacción principal. Se rechaza por accesibilidad, variación entre dispositivos y la exigencia explícita de controles equivalentes.

### 4. Persistencia no evaluable

La práctica no escribirá el estado de construcción en `localStorage` como progreso. Si la implementación necesita recordar una preferencia de orientación durante la sesión, será efímera y no formará parte de las estructuras de rondas, factores o desbloqueos. Los errores de almacenamiento seguirán usando la degradación existente.

**Alternativa considerada:** guardar cada intento para métricas. Se rechaza: el issue exige exploración separada y no autoriza nuevos datos ni contadores contaminantes.

### 5. Evidencia automatizada proporcional

Las pruebas unitarias cubrirán límites, total, suma, igualdad exacta, `3×2`/`2×3`, grupos desiguales con total seis y aislamiento del progreso. Las pruebas E2E usarán el ejecutable Chromium configurado y observarán entrada por teclado, navegación, etiquetas, reinicio y regreso a la ronda. Se conservarán los scripts existentes y se añadirá cada archivo nuevo solo a los comandos locales correspondientes.

**Alternativa considerada:** dejar la validación de interacción a revisión humana. Se rechaza porque el repositorio ya dispone de un ejecutor de navegador y el comportamiento es automatizable; la validación física posterior no bloqueará esta evidencia.

## Risks / Trade-offs

- **[Riesgo]** Los objetivos grandes pueden producir desborde o demasiados iconos. → Renderizar arreglos compactos con límites visuales, texto numérico y pruebas en 360–412 px, reutilizando la estrategia de productos altos de Aprende.
- **[Riesgo]** Una lectura ambigua de filas/columnas puede enseñar la conmutatividad como cambio silencioso. → Mantener objetivo dirigido en el estado y exigir acción/etiqueta explícita para cambiar orientación.
- **[Riesgo]** Un callback de comprobación podría escribir progreso por reutilización accidental. → Separar el contrato de retorno de práctica, añadir pruebas de invariancia antes/después y revisar callers/writers de `progression.js`.
- **[Riesgo]** Fola o `localStorage` pueden fallar durante la interacción. → Texto visible y estado en memoria como ruta principal de continuidad; audio y persistencia son auxiliares no bloqueantes.
- **[Riesgo]** La UI puede duplicar reglas matemáticas del motor. → Centralizar cálculo de total, suma y validez en funciones puras reutilizables y mantener la UI como adaptador de acciones.
- **[Riesgo]** Cambiar una ruta existente sin retirar correctamente su sustituto puede dejar dos comportamientos. → Inventariar callers, demostrar que la nueva entrada es la única ruta de práctica y retirar solo código realmente superseded; repetir E2E tras cualquier eliminación.

## Migration Plan

1. Implementar el modelo y renderer de práctica detrás de la entrada opcional de Mundo 1, sin alterar los datos existentes.
2. Integrar controles, texto/Fola y salida de regreso; conservar la ruta clásica de Aprende y la ronda.
3. Añadir pruebas unitarias y E2E locales, ejecutar los comandos declarados en Apply/Verify y registrar resultados reales.
4. Actualizar UX, modelo de aprendizaje, decisiones y trazabilidad con la excepción manipulable, sin sync a specs canónicas antes de completar implementación/verificación.
5. Rollback: retirar el enlace y renderer de práctica y conservar el flujo clásico; no requiere migración de datos porque no se crea un formato persistente nuevo.

## Open Questions

No quedan preguntas abiertas que cambien el contrato, el enfoque o el desglose. La elección concreta de nombres de selectores y organización de funciones queda para Apply mientras preserve estas interfaces observables.
