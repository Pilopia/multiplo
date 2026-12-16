# Tasks

## 1. Clasificación segura del arranque adulto

- [x] 1.1 Ubicar el consumidor existente de identidad y definir la tabla allowlisted para 401/403, 423, 429, 404 histórico, respuestas desconocidas y errores de transporte; verificar con una prueba unitaria/contractual que cada entrada produce un estado no exitoso y el mensaje español correspondiente, sin cambiar endpoints ni contrato.
- [x] 1.2 Implementar la redacción de estados, almacenamiento y logs para excluir tokens, CSRF, códigos, credenciales, URLs internas y cuerpos técnicos; verificar con un payload sintético que esos valores no aparecen en la interfaz ni en los registros.
- [x] 1.3 Mantener la transición adulta separada del contexto invitado y preservar namespace/progreso local al degradar; verificar con una prueba de regresión que 423 o red caída no inicia el flujo adulto ni borra datos invitados.

## 2. Pruebas de aceptación desde la UI

- [x] 2.1 Añadir la prueba negativa contractual que reproduce el fallo anterior con stubs controlados y comprueba que no se muestra éxito, no se afirma un diagnóstico cierto para 404 y se aplican los estados de sesión/servicio/espera/conexión; verificar ejecutando el test Node declarado para el nuevo caso.
- [x] 2.2 Añadir la prueba positiva del recorrido invitado desde Inicio hasta Aventura con el servicio remoto indisponible; verificar mediante acciones visibles del niño que la aventura inicia, conserva progreso local y no dispara solicitudes adultas.
- [x] 2.3 Añadir E2E local con Chromium/Puppeteer o el executor configurado, servidor del worktree, transporte stubbed y red externa bloqueada; verificar desde la entrada normal adulta y la entrada normal infantil estados visibles, ausencia de secretos/URLs internas y ausencia de tráfico a Pages o `https://api.pilopia.com`.
- [x] 2.4 Ejecutar la cobertura local proporcional (`npm run test` y `npm run test:e2e`, o los comandos focalizados equivalentes documentados por el repositorio) y conservar captura o clip del recorrido UI, SHA, comandos, resultados y trazas de solicitudes como evidencia pre-PR1.

## 3. Verificación de alcance y entrega

- [x] 3.1 Revisar que el diff solo afecte al consumidor, sus pruebas y los artefactos del Change, sin cambios en API, infraestructura, Pages, DNS, proxy, workflows o despliegue; verificar con inspección de diff y validación OpenSpec.
- [x] 3.2 Ejecutar `openspec validate --change "req-155-g03-cliente-de-multiplo-distinguir-fallo"` y corregir cualquier incumplimiento de escenarios, trazabilidad o formato antes de entregar el candidato para revisión independiente.
