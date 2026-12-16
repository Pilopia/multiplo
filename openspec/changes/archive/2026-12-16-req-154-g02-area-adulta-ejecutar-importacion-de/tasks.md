# Tasks

## 1. Conectar la acción adulta

- [x] 1.1 Revisar la integración existente de `progressSync`, la selección de perfil y el consentimiento en `js/app.js`/`js/progress-sync.js`, y registrar en el cambio los callers y el estado local que debe conservarse; verificar que no se introduzcan endpoint, credenciales ni flujo adulto nuevos.
- [x] 1.2 Conectar `btn-import-progress` con la operación existente `importEvents`/controlador de importación, validando consentimiento explícito, perfil único autorizado y contexto activo antes de llamar; verificar con una prueba negativa que falta de consentimiento o perfil produce cero llamadas.
- [x] 1.3 Añadir estado accesible en curso, éxito y error, bloquear el botón durante la promesa y liberar el bloqueo al resolver o rechazar; verificar que dos activaciones durante una solicitud generan una sola importación y muestran el resultado real.
- [x] 1.4 Mantener la semántica de outbox y origen local ante error o respuesta parcial, sin limpiar, borrar ni marcar sincronizado; verificar que progreso, pendientes y rechazados siguen disponibles después de HTTP/red fallida.

## 2. Pruebas unitarias y de contrato

- [x] 2.1 Añadir la prueba negativa de Request #154 que falle contra el comportamiento actual y cubra consentimiento/perfil ausentes sin llamada al transporte; verificarla con `node --test` antes de la implementación y nuevamente después.
- [x] 2.2 Añadir pruebas positivas de Request #154 para llamada a `importEvents`, payload consentido, resultado real, single-flight y preservación local ante fallo; verificar con `npm run test:unit` o el comando unitario específico declarado en `package.json`.
- [x] 2.3 Cubrir respuestas parciales, duplicados, rechazados y errores 401/403/423/429/red sin reintentos agresivos ni modificación de datos locales; verificar que las pruebas conservan las invariantes de `optional-progress-synchronization`.

## 3. E2E de navegador desde la entrada normal

- [x] 3.1 Añadir o ajustar una prueba Chromium/Puppeteer que abra la aplicación local, entre al área adulta por la UI normal, seleccione el perfil sintético y confirme sincronización; verificar visualmente estado en curso y resultado, sin sustituir acciones de UI por llamadas a funciones.
- [x] 3.2 Hacer que el E2E intercepte únicamente el transporte sintético/local, soporte `MULTIPLO_STAGING_URL` para CI y bloquee red externa; verificar que no solicita GitHub Pages ni `https://api.pilopia.com` y que no exige `http://192.168.0.194:8101` antes de PR1.
- [x] 3.3 En el mismo recorrido, activar Importar dos veces mientras la respuesta está retenida y capturar una evidencia local reproducible (captura o clip) de una sola solicitud y del resultado final; verificar el artefacto junto con el log del test.

## 4. Verificación pre-PR y evidencia

- [x] 4.1 Ejecutar las pruebas unitarias/contrato relevantes y el E2E local con el servidor del worktree, Chromium configurado, red externa bloqueada y datos sintéticos; registrar comandos, SHA, resultados y fallos en la evidencia del candidato.
- [x] 4.2 Ejecutar `openspec validate --change req-154-g02-area-adulta-ejecutar-importacion-de --strict` y revisar que la delta, diseño y tareas estén completas, que cada requisito tenga escenarios y que no haya cambios de infraestructura; conservar el resultado como evidencia.
- [x] 4.3 Revisar el diff limitado al Change y a las pruebas necesarias, comprobando que no se modifican endpoint, credenciales, puerta adulta, Pages, DNS, proxy, base path, workflows ni datos locales; registrar la revisión independiente requerida antes de solicitar el PR.
