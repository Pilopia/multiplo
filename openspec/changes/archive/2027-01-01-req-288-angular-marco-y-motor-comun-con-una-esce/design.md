# Design

## Context

La línea base actual es una aplicación web estática con lógica de aventura, escenas de Manzana, assets SVG/WAV y pruebas Node/E2E existentes. La referencia exacta de la escena a migrar es `8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7` (`js/mundo-manzana-early.js` y su integración). El contrato de esta propuesta añade un checkout Angular local y una frontera de piloto; no cambia el contrato de publicación ni la persistencia.

## Goals / Non-Goals

**Goals:**

- Introducir un marco de partida y un motor de ronda únicos, con una interfaz de operación que emita señales de contenido, interacción y evaluación.
- Migrar únicamente el recorrido 1 × 4 del cerdo, conservando el significado matemático, arte y audio versionados de la línea base.
- Mantener geometría exterior, acciones comunes, fallback textual, foco, toque/teclado y scroll accesible estables entre fases.
- Dejar una entrada local única, documentación reproducible y pruebas Change-scoped para el piloto.

**Non-Goals:**

- No portar 4 × 1, otras escenas de Manzana, Ruedas, Trío ni futuros mundos; #289 queda fuera de este Change.
- No implementar división, álgebra, logaritmos, nuevas locuciones, rediseño de assets, sesión, persistencia, backend o sincronización.
- No cambiar Pages, DNS, proxy, base path, workflows, Staging LAN, producción ni sitios históricos.

## Decisions

### 1. Separar motor, marco y operación

El motor será el único dueño de la máquina de estados de la ronda: fase actual, habilitación de continuar, corrección, feedback, cancelación de audio y avance. El marco será el único dueño de layout, foco, navegación secundaria, fila de continuación y scroll. La operación de Manzana recibirá el contexto de fase y devolverá contenido/arte y señales de interacción o evaluación; no conocerá el DOM del marco ni reproducirá audio común.

Se elige esta frontera porque permite añadir operaciones posteriores sin copiar reglas de avance. Se descarta que cada escena sea un componente autónomo con su propio botón, audio y transición, porque duplicaría precisamente el comportamiento que este Change debe estabilizar.

### 2. Angular mínimo y recursos existentes

Se usará el esqueleto Angular mínimo ya autorizado por el Change, sin backend ni librería UI pesada. Los assets `manzana.svg`, `pig.svg` y clips/efectos versionados se consumirán desde el repositorio; el adaptador conservará el contenido y la semántica de la referencia SHA indicada. No se regraban audios ni se crean sustitutos TTS.

La alternativa de mantener una segunda implementación paralela en el DOM legado se rechaza para la ruta piloto: crea dos fuentes de navegación y dificulta probar la estabilidad. La retirada de la ruta duplicada se hará solo después de que el adaptador Angular cubra el recorrido y las pruebas Change-scoped pasen; cualquier ruta no reemplazada se conservará con una razón explícita.

### 3. Contrato de scroll y geometría

El marco calcula su tamaño con layout responsive y límites relativos al viewport, no con una altura exterior fija en píxeles. Cada fase declara `scrollMode`; `none` evita overflow innecesario y `content` aplica overflow únicamente al panel central. Un indicador no interactivo de contenido restante se muestra cuando el panel puede desplazarse. El arrastre mantiene su área de puntero y una alternativa por toque/teclado para que el scroll no sea requisito de precisión fina.

### 4. Audio cancelable con fallback visual

El motor solicita reproducción a un servicio compartido que acepta el estado de silencio, cancela el clip anterior al cambiar de fase y notifica fallo sin rechazar la transición visual. La escena conserva texto equivalente y el control de continuar depende de la finalización visual, no de `ended` del audio. Se reutiliza el mapeo existente; los clips faltantes se registran como evidencia, no se inventan.

### 5. Acceso local y evidencia

El acceso inicial del piloto apuntará directamente a la única escena implementada. README, fixtures y pruebas usan datos sintéticos y red local bloqueada; no se usarán credenciales de producción ni llamadas públicas. Las verificaciones de navegador se añadirán como suites Change-scoped, con escenarios separados para idiomas, viewport, audio, texto ampliado y ambos modos de scroll. Los comandos serán específicos de los archivos nuevos del Change.

### 6. Inventario de reutilización, modificación y retiro

- **Reutilizar:** assets de `assets/objects/`, audio/manifest versionado, semántica y momentos de Manzana de `8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7`, y contratos canónicos de `apple-world-early`, `question-round-engine`, `web-base-responsive-pwa`, `internationalization-contract`, `star-guide-voice-text` y `qa-accessibility-experience-regressions`.
- **Modificar:** nueva superficie Angular, adaptador exclusivo de 1 × 4, marco/scroll común, acceso local, README y pruebas del Change.
- **Retirar dentro del alcance:** solo la ruta duplicada que quede demostrada como sustituta exacta del piloto 1 × 4; se conservará cualquier ruta legado que sirva a escenas fuera del alcance y se documentará como no retirada.
- **No tocar:** backend, sesión, persistencia, publicación, Worker/D1, Pages, workflows y sitios históricos.

## Risks / Trade-offs

- [Riesgo] Los clips existentes pueden no cubrir literalmente cada fase migrada → Mitigación: inventariar y mapear antes de implementar; fallback textual funcional y reporte explícito de faltantes.
- [Riesgo] La migración puede introducir dos fuentes de transición → Mitigación: contrato único de motor/marco, prueba de no avance residual y retiro solo con evidencia de sustitución.
- [Riesgo] Texto ampliado o viewport corto puede hacer crecer la fase → Mitigación: `scrollMode: content`, panel central desplazable, mediciones por fase y prueba a móvil estrecho.
- [Riesgo] Angular puede añadir complejidad o dependencias no presentes → Mitigación: esqueleto mínimo, sin backend ni librería UI pesada, y revisión de package/dependency diff en Apply.
- [Riesgo] La referencia SHA puede divergir de la rama candidata → Mitigación: fijar el SHA en README y evidencia, comparar explícitamente los assets y momentos portados antes de declarar paridad.

## Migration Plan

1. En Apply, crear el esqueleto y el contrato del motor/marco sin activar publicación ni modificar infraestructura.
2. Conectar el adaptador 1 × 4 a los assets y señales de la referencia, después añadir audio/fallback y acceso directo.
3. Añadir pruebas unitarias y E2E locales Change-scoped; ejecutar primero las pruebas del piloto y repetirlas tras retirar cualquier ruta duplicada demostrada.
4. Documentar SHA, comandos, resultados y límites en README/informe local.
5. Rollback: conservar la rama y revertir el commit de la migración Angular; no tocar datos durables ni servicios externos. La integración queda pausada hasta el visto bueno local de Silverio.

## Open Questions

No quedan preguntas abiertas que cambien el alcance, el contrato o la descomposición de tareas. La disponibilidad exacta de cada clip se tratará como resultado verificable de inventario y no como permiso para ampliar el alcance.
