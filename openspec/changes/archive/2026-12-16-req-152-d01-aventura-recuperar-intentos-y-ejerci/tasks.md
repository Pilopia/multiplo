# Tasks

## 1. Censo y regresión inicial

- [x] 1.1 Inventariar los lectores/escritores actuales de checkpoints, plan, intentos, ayudas y feedback en el orquestador, store y agrupación; verificar el inventario con `rg` y dejar identificadas las escrituras sustituidas o conservadas.
- [x] 1.2 Añadir una prueba negativa reproducible que demuestre la pérdida o mezcla de una agrupación parcial después de recarga/cambio de namespace; verificar que falla contra la línea base y conservarla como regresión del Change.

## 2. Checkpoint local y compatibilidad

- [x] 2.1 Extender el sobre local versionado para serializar identidad estable de ciclo/actividad/ejercicio, posición, intento, ayudas, feedback, datos parciales, confirmaciones y `continuable`, respetando namespace, plan fuera de `state` y límite de tamaño; verificar con pruebas unitarias de esquema, tamaño y contexto.
- [x] 2.2 Implementar la escritura automática tras cada interacción confirmada y transición relevante, con fallback en memoria y aviso honesto ante `SecurityError`, cuota o JSON no serializable; verificar con pruebas unitarias de escritura fallida y conservación del último snapshot válido.
- [x] 2.3 Implementar la lectura/migración conservadora de snapshots antiguos, preservando campos desconocidos, progreso válido y el snapshot original, con migración repetible; verificar ejecutando la migración dos veces y comparando que no duplica ni destruye datos.
- [x] 2.4 Reforzar el aislamiento por namespace y generación de contexto para descartar respuestas tardías de invitado/perfil anterior; verificar con una prueba negativa de mezcla y una positiva de dos perfiles y vuelta al invitado.

## 3. Orquestador y mecánica de agrupación

- [x] 3.1 Conectar el orquestador de recuperación con la rehidratación de actividad, índice, semilla, intento, ayudas, feedback y estado parcial, exponiendo si la actividad es continuable sin regenerar el plan; verificar con pruebas unitarias de reanudación e idempotencia.
- [x] 3.2 Conectar las acciones confirmadas de la tarjeta de agrupación al checkpoint, conservando variante, orientación, elementos/posiciones y estado corregible sin convertir la práctica en evidencia evaluable; verificar con pruebas unitarias de agrupación parcial, feedback incorrecto y almacenamiento fallido.
- [x] 3.3 Evitar duplicación de resultados cuando una confirmación se repite después de recarga y conservar la procedencia del primer intento; verificar con una prueba de intento incorrecto/corrección que compruebe orden, claves estables y ausencia de doble evidencia.

## 4. Validación E2E local y evidencia

- [x] 4.1 Añadir una prueba E2E de Chromium/Puppeteer desde Inicio/entrada infantil que manipule una agrupación con controles visibles, use ayuda, registre un intento parcial, recargue y continúe sin duplicados; verificar con `npm run test:req152:e2e` o el comando equivalente declarado en `package.json`.
- [x] 4.2 Hacer que la prueba E2E admita `MULTIPLO_STAGING_URL` para integración en `e2e-staging`, manteniendo por defecto servidor local y red externa bloqueada; verificar que la prueba local no solicita GitHub Pages, `https://api.pilopia.com` ni el staging pre-PR1.
- [x] 4.3 Capturar durante la ejecución E2E una evidencia observable del recorrido recuperado (capturas o clip local) y registrar SHA, comandos, resultados, tráfico bloqueado y revisión independiente en los artefactos de entrega; verificar que la evidencia corresponde al flujo real y no a llamadas de funciones internas.
- [x] 4.4 Ejecutar las pruebas unitarias, de contrato y E2E locales proporcionales (`npm run test:unit`, la prueba nueva de persistencia y `npm run test:e2e` o sus subconjuntos); verificar que pasan con Chromium disponible y que los fallos se documentan sin afirmar despliegue o staging pre-PR1.
