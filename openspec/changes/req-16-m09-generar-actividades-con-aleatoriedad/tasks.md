# Tasks

## 1. Contrato determinista y fixtures

- [x] 1.1 Definir la entrada normalizada de generación (semilla no vacía, versión, configuración e historial) y su validación en `js/question-engine.js`; verificar con pruebas unitarias casos válidos, entrada vacía y ausencia de `Math.random`/`Date.now` en la ruta determinista (escenarios de planes reproducibles).
- [x] 1.2 Implementar el PRNG local derivado de semilla y el orden determinista de candidatos, modalidades, posiciones y recursos sin dependencias nuevas; verificar que dos llamadas con la misma entrada sean profundamente iguales y dos semillas fixtures produzcan variación válida.
- [x] 1.3 Crear fixtures de semillas para las 100 parejas `a=1..10`, configuración de tablas 1–10, historial de fallos y factores pendientes; verificar cobertura, semántica dirigida `a×b` y ausencia de tablas o factores fuera de rango.

## 2. Generación de rondas y opciones

- [x] 2.1 Integrar selección por fases de actividades actuales y repaso, priorizando pendientes y fallos ponderados y evitando duplicados cuando el catálogo lo permita; verificar tres actividades actuales y una de repaso en tablas 2–10, repaso excluido de cobertura y repetición mínima ante catálogo insuficiente.
- [x] 2.2 Mantener las modalidades existentes, posiciones variadas y recursos locales; verificar que `encuentra operación` conserve el primer factor y use valores `b` distintos cuando haya capacidad.
- [x] 2.3 Fortalecer la validación de opciones para producir exactamente tres opciones distintas y una solución correcta sin distractores ambiguos; verificar todas las modalidades y los 100 pares con pruebas unitarias negativas.
- [x] 2.4 Conservar evaluación de primer intento, reintentos, estrellas, dominio, prerrequisitos y desbloqueos sin cambios; verificar las regresiones de tabla 1, tablas 2–10, repaso y ausencia de tabla 11.

## 3. Identidad y persistencia local del plan

- [x] 3.1 Generar una semilla nueva para cada sesión nueva y asociar semilla, versión, configuración, historial y representación del plan a cada actividad; verificar serialización y relectura idéntica con almacenamiento sintético.
- [x] 3.2 Integrar la lectura/escritura tolerante con los namespaces locales existentes sin modificar progreso histórico ni preparar el checkpoint de #17; verificar almacenamiento corrupto, bloqueado o ausente mediante fallback de memoria y continuidad de juego sin red.
- [x] 3.3 Mantener la práctica opcional, voz Fola, texto de respaldo y recursos SVG/WAV versionados fuera del plan evaluable; verificar que fallos de audio o almacenamiento no bloqueen la ronda.

## 4. Integración de aplicación y navegador local

- [x] 4.1 Conectar la ruta determinista al inicio de ronda de `js/app.js` y conservar compatibilidad de fixtures existentes; verificar en navegador local el plan estable tras relectura, orden de preguntas, opciones y navegación sin recarga variable.
- [x] 4.2 Añadir pruebas de navegador local con el Chromium configurado para semillas, variación, responsive y fallback de audio/almacenamiento; verificar que las pruebas usen servidor local, datos sintéticos y cero tráfico público.
- [x] 4.3 Revisar callers y retirar únicamente cualquier ruta de generación duplicada que quede sustituida por el motor central; verificar que no existan dos fuentes activas de selección y repetir las regresiones afectadas.

## 5. Validación y evidencia de entrega

- [x] 5.1 Ejecutar `npm ci` si existe lockfile y `npm run prepare:fola`; verificar checksum/manifiesto del artefacto exacto fijado por el script y registrar el resultado real sin sustituir fallos.
- [x] 5.2 Ejecutar `npm run build:pages`, `npm test` y `npm run test:e2e` con navegador local; verificar unitarias, fixtures, regresiones, plan idéntico, ausencia de duplicados, opciones válidas y responsive, registrando códigos de salida reales.
- [x] 5.3 Ejecutar `openspec validate --change req-16-m09-generar-actividades-con-aleatoriedad --strict`; verificar todos los Requirements con escenarios, deltas modificados completos y trazabilidad issue #16 → pruebas → evidencia.
- [x] 5.4 Actualizar en el mismo Change únicamente la documentación normativa y matriz de trazabilidad que resulte afectada por la implementación; verificar diff, alcance de un solo issue y ausencia de cambios en Pages, base path, workflows, infraestructura, otros repositorios o servicios públicos.

> Apply note: el `npm ci` exacto en el worktree terminó con exit 226 por `EROFS` al retirar el symlink `node_modules/.bin`, que apunta al árbol compartido montado como solo lectura. Se resolvió la limitación de entorno ejecutando el mismo `npm ci` contra el `package-lock.json` y `package.json` copiados a un root temporal escribible (`/tmp/multiplo-npm-ci.IJDw4y`), con exit 0 y 115 paquetes instalados. `npm run prepare:fola` en el candidato terminó con exit 0: SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`, manifiesto válido con 490 clips y 25 catálogos.
