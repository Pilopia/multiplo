# Tasks

## 1. Inicio y navegación

- [x] 1.1 Ajustar el marcado y la presentación de Inicio para que `Jugar`/`Continuar` sea la acción infantil primaria y `Opciones para adultos` sea una entrada explícita separada; verificar en el navegador que los controles adultos no formen parte de la superficie del juego.
- [x] 1.2 Conectar el retorno de la superficie adulta con el punto de Inicio que la abrió y restaurar foco visible con fallback seguro; verificar por teclado que el foco vuelve a `Opciones para adultos` y que no se mezclan controles adultos con el juego.
- [x] 1.3 Conservar consentimiento, enlace exacto `https://pilopia.com/familias/`, acceso adulto, perfiles aislados y degradación 401/403/423/429/red; verificar que el cambio no añade solicitudes de identidad al cargar o jugar como invitado.

## 2. Cobertura de comportamiento

- [x] 2.1 Añadir una prueba negativa de regresión que reproduzca el defecto previo: un invitado en 360 px no debe necesitar abrir la entrada adulta ni interactuar con controles adultos para iniciar el juego; verificar que la prueba falla contra la organización anterior y pasa con el cambio.
- [x] 2.2 Añadir una prueba positiva de retorno adulto desde la entrada normal, con foco y aislamiento de superficies; verificar que vuelve a Inicio y conserva el foco observable.
- [x] 2.3 Actualizar o añadir E2E Chromium/Puppeteer desde la UI real, sin llamadas internas, cubriendo invitado, 360×800, teclado, toque/clic, entrada adulta y retorno; verificar ausencia de overflow y solicitudes a GitHub Pages o `https://api.pilopia.com`.
- [x] 2.4 Mantener el E2E compatible con `MULTIPLO_STAGING_URL` y el comando/workflow `e2e-staging` si la suite se integra allí, sin ejecutar staging `:8101` antes de PR1; verificar que la ejecución local usa el servidor del worktree y red externa bloqueada.

## 3. Verificación y evidencia Apply

- [x] 3.1 Ejecutar las pruebas unitarias y de contrato afectadas, incluyendo las suites de identidad, i18n, responsive y regresiones de Inicio declaradas en `package.json`; registrar comandos, códigos de salida y resultados reales.
- [x] 3.2 Ejecutar las pruebas E2E locales del Change con Chromium contra el servidor del worktree; registrar viewport, fixtures sintéticos, bloqueo de red, resultados y cualquier limitación.
- [x] 3.3 Capturar evidencia visual local del recorrido infantil y del retorno adulto a 360 px, y dejarla referenciada junto con el SHA del candidato y la trazabilidad al Request #151, H-UX-01 y H-PERSIST-02. Evidencia: `apply-evidence.md` (capturas SHA-256 `e7c7b49ea007de2ff2f4225712c742fefa3acc7824f6282cc9103bd5810698c6` y `2024f398f36d69d0974d51547d6ae6af664e1eda95a0854d5ac74abd192d0928`; candidato final pendiente de consolidación/Verify).
