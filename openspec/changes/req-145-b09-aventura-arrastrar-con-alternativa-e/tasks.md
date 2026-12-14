# Tasks

## 1. Contrato e integración de la interacción

- [x] 1.1 Auditar la entrada normal de Aventura, las tarjetas de series y agrupaciones de #138/#139 y sus comandos/validadores compartidos; verificar con lectura de código y las suites existentes que el alcance no cambia catálogo, progreso ni controles alternativos.
- [x] 1.2 Implementar el inicio, actualización y cancelación del gesto de arrastre para términos de series y objetos de agrupaciones; verificar que `pointercancel`, salida de tarjeta y soltado fuera de destino restauran el estado confirmado sin llamar al validador ni a writers de progreso.
- [x] 1.3 Conectar un `drop` válido al mismo comando semántico que usan botones y controles de toque/teclado; verificar con pruebas unitarias que serie y agrupación producen estados idénticos y que el arrastre no sustituye ni oculta las alternativas.
- [x] 1.4 Mantener feedback, foco, límites, estado de error y transición única compartidos por todas las modalidades; verificar que un error sigue siendo corregible y que un acierto no permite doble avance.

## 2. Pruebas negativas y positivas de contrato

- [x] 2.1 Añadir una prueba negativa que reproduzca el fallo previo de un gesto cancelado o soltado fuera de destino y ejecutarla contra la base previa para registrar que falla antes del cambio; conservar el caso como regresión explícita.
- [x] 2.2 Añadir pruebas positivas de reordenar una serie y redistribuir una agrupación mediante arrastre, teclado y toque/clic; verificar el mismo orden/distribución, el mismo validador, el error reintentable y una sola confirmación.
- [x] 2.3 Añadir regresiones de progreso, estrellas, desbloqueos y familias no relacionadas; verificar que cancelaciones y destinos inválidos no escriben progreso y que el flujo clásico permanece intacto.

## 3. E2E Chromium desde la entrada normal

- [x] 3.1 Crear o actualizar la suite E2E con servidor local, red externa bloqueada y datos sintéticos; verificar desde la navegación visible de Aventura el caso negativo de agrupación, el destino válido posterior y el caso positivo de serie sin invocar funciones internas para sustituir acciones del niño.
- [x] 3.2 Verificar en Chromium la equivalencia de arrastre, teclado y toque/clic en 360 px y escritorio, incluidos nombres accesibles, foco visible, límites, cancelación y ausencia de overflow; guardar capturas o clip local del recorrido.
- [x] 3.3 Preparar la suite para aceptar `MULTIPLO_STAGING_URL` en `e2e-staging` y verificar localmente que no exige ni ejecuta `http://192.168.0.194:8101` antes de PR1 ni genera tráfico a GitHub Pages o `https://api.pilopia.com`.

## 4. Verificación local y evidencia del Change

- [x] 4.1 Ejecutar `npm run test:req138:unit`, `npm run test:req139:unit` y las nuevas pruebas unitarias/contractuales; registrar comandos, códigos de salida, resultados, semillas y casos negativos/positivos.
- [x] 4.2 Ejecutar `npm run test:req138:e2e`, `npm run test:req139:e2e` y la nueva suite E2E local con Chromium; registrar servidor usado, bloqueo de red, viewports, artefactos visuales y cualquier limitación sin afirmar staging o despliegue.
- [x] 4.3 Ejecutar `openspec validate --change "req-145-b09-aventura-arrastrar-con-alternativa-e" --strict` o la forma posicional equivalente aceptada por el CLI; corregir cualquier incumplimiento de escenarios, deltas, trazabilidad o alcance antes de entregar el candidato.
