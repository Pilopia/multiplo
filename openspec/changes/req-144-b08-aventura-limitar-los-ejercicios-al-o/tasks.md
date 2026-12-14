# Tasks

## 1. Contrato de objetivo y generación dirigida

- [x] 1.1 Inventariar los callers y payloads actuales del orquestador, catálogo y familias de agrupaciones, sumas, series/patrones, multiplicación y asociación; verificar que el inventario quede trazado en el Change y no incluya infraestructura ni rutas históricas.
- [x] 1.2 Implementar el contexto dirigido de tabla/objetivo para planes nuevos y pasarlo a los generadores locales; verificar tablas 1–10, semántica `a×b = a grupos de b`, determinismo y ausencia de cambios en `ADVENTURE_PLAN_VERSION` mediante pruebas unitarias.
- [x] 1.3 Ajustar cada familia evaluable para derivar sus grupos, tamaño, paso o par desde el objetivo habilitado; verificar que cada payload tenga solución válida, límites del catálogo y una sola interpretación matemática en la prueba de contrato.
- [x] 1.4 Implementar la validación de compatibilidad de objetivo y procedencia de repaso; verificar que un ejercicio de repaso ajeno se conserva como repaso pero no puede acreditar práctica ni dominio del objetivo actual.

## 2. Compatibilidad de sesiones y cobertura negativa/positiva

- [x] 2.1 Agregar la prueba negativa que reproduzca la selección previa con ambos factores fuera de la tabla y confirmar que el caso falla antes de la corrección en el fixture/regresión correspondiente y pasa rechazado después del cambio.
- [x] 2.2 Agregar la prueba positiva para 100 semillas de tabla 2 y 100 de tabla 5, cubriendo multiplicación, grupos/sumas, series/patrones vinculados y asociación; verificar que cada actividad evaluable coincide con su objetivo y que la misma entrada produce el mismo plan.
- [x] 2.3 Agregar la regresión de sesión persistida v2; verificar con igualdad profunda que recuperación conserva versión, plan, payload, índice, estado y procedencia históricos, y que solo la creación de planes nuevos aplica B08.

## 3. Integración y evidencia de validación

- [x] 3.1 Ejecutar las pruebas unitarias y de contrato declaradas para el Change con servidor local cuando aplique, datos sintéticos y red externa bloqueada; verificar y registrar comandos, SHA, resultado y cualquier cobertura no ejecutada.
- [x] 3.2 Si la modificación cambia la ruta visible de Aventura, añadir y ejecutar E2E Chromium/Puppeteer desde la entrada normal del juego, sin sustituir acciones del niño por llamadas internas; verificar recorrido observable, responsive aplicable y ausencia de solicitudes a Pages/API pública.
- [ ] 3.3 Solicitar y registrar revisión independiente de los deltas y de la evidencia; verificar que el paquete de entrega incluye OpenSpec, pruebas negativas/positivas, resultado local, estado `POST_PR1_E2E_PENDING` si corresponde y PR sin despliegue manual.
