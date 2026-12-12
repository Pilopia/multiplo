# Tasks

## 1. Preparación y fixtures sintéticos

- [x] 1.1 Verificar en el worktree y en la evidencia de entrega que el PR del issue 79 está integrado; si no lo está, producir un bloqueo explícito y no ejecutar la QA del issue 80.
- [x] 1.2 Definir fixtures versionados y aislados para `principiante`, `dificultad repetida`, `autónomo` y `regreso`, con objetivos, historial, dificultad, semillas y tres ciclos; verificar que no contienen datos reales ni comparten estado mutable.
- [x] 1.3 Añadir el guard de alcance y red de prueba para mocks locales, bloqueo de solicitudes externas y ausencia de llamadas a API pública, Drive o TSV; verificar el comportamiento con una aserción negativa reproducible.

## 2. Harness de trazas y QA pedagógica

- [x] 2.1 Implementar el recorrido sintético de tres ciclos para los cuatro perfiles usando la aventura existente; verificar calentamiento, entrenamiento, estiramiento, repaso y flujo sin menú obligatorio.
- [x] 2.2 Emitir una traza estructurada por selección/transición con perfil, ciclo, semilla, fase, objetivo, razón, familia, mecánica, dificultad y marca de repaso; verificar que una ejecución repetida con las mismas entradas produce la misma traza.
- [x] 2.3 Implementar la comparación de dos perfiles aislados con el mismo objetivo y verificar rutas, apoyos, familias o mecánicas diferentes solo cuando existan alternativas habilitadas, sin mezclar historiales.
- [x] 2.4 Verificar variedad real entre los tres ciclos y perfiles, incluyendo familias y mecánicas disponibles, y registrar como limitación cualquier combinación sin alternativas en vez de fabricar variedad.
- [x] 2.5 Cubrir la omisión de un reto contextual durante entrenamiento y verificar continuidad, conservación del contexto y ausencia de penalización, bloqueo o cambio artificial de dominio.

## 3. Cobertura E2E local y fallback

- [x] 3.1 Añadir la comprobación de navegador local para observar inicio, fases, transición, reto omitible, cierre y ausencia de menús obligatorios; verificarla con el ejecutor Chromium configurado, datos sintéticos y red bloqueada.
- [x] 3.2 Cubrir fixtures de audio válido y ausente/silenciado y verificar que el texto equivalente, controles y continuidad permanecen disponibles sin reintentos agresivos ni sustitución de locale.
- [x] 3.3 Ejecutar las regresiones unitarias e integración pertinentes de aventura, adaptación, recuperación, audio e internacionalización; verificar resultados reales y conservar comandos y códigos de salida.

## 4. Evidencia, trazabilidad y cierre

- [x] 4.1 Consolidar semillas, trazas, resultados, capturas o artefactos locales y bloqueos concretos en la evidencia del Change; verificar que distingue realizado, pendiente y bloqueado.
- [x] 4.2 Actualizar la trazabilidad del issue 80 con la capacidad `pedagogical-adventure-qa`, escenarios y pruebas ejecutadas; verificar que no se declara certificación de aprendizaje, QA lingüística integral, importación ni incrementos posteriores.
- [x] 4.3 Revisar el diff para confirmar que solo contiene el alcance del issue 80, que no toca infraestructura, Pages, DNS, workflows, API, otros repositorios o mini me, y que no añade inventario/audio ficticio; verificar con búsqueda de rutas y revisión de cambios.
- [x] 4.4 Ejecutar `openspec validate --change req-80-17-qa-pedagogica-y-aventura-continua` y las comprobaciones locales declaradas, registrar sus resultados reales y preparar el PR único del issue sin desplegar.
