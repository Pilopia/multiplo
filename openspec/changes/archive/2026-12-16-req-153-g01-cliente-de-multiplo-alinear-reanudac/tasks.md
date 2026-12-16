# Tasks

## 1. Contrato y consumidor

- [x] 1.1 Confirmar en la evidencia OpenAPI del cambio los parámetros y la forma de respuesta de `GET /api/v1/progress/{profileId}/{productId}/sessions/resume`, y registrar esa referencia en la prueba de contrato; verificar que no se introducen aliases ni se reutiliza el diagnóstico CSRF.
- [x] 1.2 Ajustar exclusivamente el consumidor de reanudación remota en `js/progress-sync.js` para emitir la ruta canónica sin `sessionId`, conservando la base URL configurable y verificando mediante una prueba que producción mantiene `https://api.pilopia.com` como predeterminado.
- [x] 1.3 Mantener la recuperación local y el consentimiento: ante ausencia remota, `401/403/423/429`, error de red o respuesta fuera de contexto, verificar que el checkpoint local permanece intacto y que no se activa sincronización automática.

## 2. Pruebas de regresión y contrato

- [x] 2.1 Añadir la prueba negativa que falla contra el comportamiento anterior con `sessionId` en la ruta y comprobar que la prueba reproduce H-API-03 antes de la corrección.
- [x] 2.2 Añadir la prueba positiva que capture método, URL, parámetros y respuesta documentada, y verificar que solo usa `GET /api/v1/progress/{profileId}/{productId}/sessions/resume`.
- [x] 2.3 Ejecutar las pruebas unitarias y contractuales declaradas del cambio con mocks y datos sintéticos, sin red externa; registrar comandos, resultado y SHA candidato en la evidencia del cambio.

## 3. Verificación local y preparación de staging

- [x] 3.1 Ejecutar la comprobación E2E local aplicable con Chromium/Puppeteer contra el servidor del worktree y red externa bloqueada, verificando que no hay solicitudes a GitHub Pages ni a `https://api.pilopia.com`.
- [x] 3.2 Preparar la variante de prueba para aceptar `MULTIPLO_STAGING_URL` y el origen `http://192.168.0.194:8104` sin convertirlo en valor predeterminado, y verificar su conexión al comando/workflow `e2e-staging` si existe una ruta declarada para este cambio.
- [x] 3.3 Ejecutar validación OpenSpec del cambio y comprobar que `proposal.md`, el delta en `specs/optional-progress-synchronization/spec.md`, `design.md` y `tasks.md` existen, son coherentes y quedan listos para Apply.
