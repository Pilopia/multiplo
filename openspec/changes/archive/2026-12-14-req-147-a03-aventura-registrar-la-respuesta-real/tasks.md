# Tasks

## 1. Contrato y pruebas unitarias

- [x] 1.1 Censar los callers y writers del registrador de evidencia, la evaluación de producto y la transición de Aventura, y documentar en el diff qué superficies se reutilizan o se retiran; verificar que el inventario cubre #136 y la spec delta de `adventure-continuous-orchestration`.
- [x] 1.2 Añadir la prueba negativa de regresión para un producto obligatorio que falla y acierta, y para `Continuar`/omitir sin respuesta; ejecutar la prueba antes de la implementación y conservar el resultado fallido como evidencia pre-cambio, sin convertirlo en una implementación ficticia. <!-- Pre-cambio: node --test tests/request-147-a03.test.js falló en intento ausente y reclasificación de duplicado; corregido y repetido en verde. -->
- [x] 1.3 Implementar el contrato de registro en el envío real usando los identificadores existentes de ciclo, actividad, objetivo, intento y resultado; verificar con prueba unitaria que el primer fallo permanece fallo cuando el segundo intento acierta.
- [x] 1.4 Hacer idempotente el mismo envío mediante una clave estable por ciclo, actividad e intento; verificar que doble procesamiento conserva una sola entrada y que un intento posterior produce únicamente su propio registro.
- [x] 1.5 Mantener fuera del writer las acciones de `Continuar`, omisión y apertura/renderizado, y conservar recompensas y almacenamiento remoto sin cambios; verificar con pruebas de contrato que ninguna de esas acciones añade evidencia o solicitudes remotas.

## 2. Integración del flujo infantil

- [x] 2.1 Conectar la evaluación observable de la actividad obligatoria de producto al registrador reutilizado sin alterar la barrera de avance ni los planes históricos; verificar los escenarios de error, reintento, acierto y avance único en pruebas de integración.
- [x] 2.2 Añadir la prueba positiva desde la entrada normal `Jugar`/`Continuar`, con clics del navegador sobre la respuesta incorrecta, la correcta y `Continuar` dos veces; verificar en la UI y en el estado observable que existen ambos resultados, el primero conserva fallo y el índice avanza una sola vez.
- [x] 2.3 Añadir el recorrido E2E negativo desde la entrada normal para resolver u omitir y después continuar; verificar que no aparece evidencia adicional ni duplicada y que no se realizan llamadas a GitHub Pages, `https://api.pilopia.com` u otros destinos externos.
- [x] 2.4 Si el nuevo E2E requiere staging, preparar soporte para `MULTIPLO_STAGING_URL` y su comando `e2e-staging` sin ejecutarlo contra `http://192.168.0.194:8101` antes de PR1; verificar que la ejecución local permanece contra el servidor del worktree con red bloqueada.

## 3. Verificación y evidencia pre-PR

- [x] 3.1 Ejecutar las pruebas unitarias y de contrato declaradas para el cambio, incluida la prueba positiva y la negativa posterior a la corrección; registrar comandos, SHA, resultados y cualquier bloqueo reproducible. <!-- npm run test:unit: 253/253; npm run test:req147:a03:unit: 2/2; pre-cambio: 2 fallos reproducibles; worktree HEAD 43c0dacf66c281f6aca2aa26848d586484a9f189. -->
- [x] 3.2 Ejecutar el E2E Chromium/Puppeteer local con la entrada normal, sin sustituir acciones infantiles por llamadas a funciones, y guardar capturas o clip del recorrido junto con la traza de evidencia y la comprobación de red externa bloqueada. <!-- npm run test:req147:a03:e2e: 1/1; captura /tmp/request-147-a03-adventure.png; external=[]; fuentes abortadas. -->
- [x] 3.3 Ejecutar la suite de regresión proporcional de Aventura y verificar que no cambian recompensas, persistencia remota, reintentos, desbloqueos ni sesiones históricas; registrar el resultado real en la entrega del Change. <!-- regresión E2E proporcional: 8/8; incluye Aventura, B04/B05/B07 y sesión #17; sin red externa. Corrección del check candidato: npm run test:e2e, 67/67 subtests, exit 0, 64.7 s, incluye Request #147 y sin red externa. -->
- [x] 3.4 Revisar el diff contra proposal, design y spec delta, confirmar que no hay cambios de infraestructura/publicación/API y ejecutar la validación oficial de OpenSpec; verificar que todas las tareas, escenarios y evidencias quedan trazables a Request #147 y que el estado queda listo para revisión independiente. <!-- openspec validate req-147-a03-aventura-registrar-la-respuesta-real --strict: valid=true; git diff --check: 0; solo script de regresión/E2E y tareas OpenSpec; sin infraestructura/publicación/API. -->
