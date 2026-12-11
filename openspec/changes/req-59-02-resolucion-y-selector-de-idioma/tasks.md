# Tasks

## 1. Resolver y contrato de disponibilidad

- [x] 1.1 Implementar el resolver puro con precedencia preferencia explícita → primer idioma compatible del navegador → país aproximado normalizado → `en-US`, y verificar con pruebas unitarias los escenarios de preferencia, PT, país desconocido, alias `es` y entradas malformadas.
- [x] 1.2 Separar estado lógico y efectivo del runtime i18n, reutilizar la validación de catálogos y verificar que un locale incompleto conserva la preferencia, mantiene el idioma operativo y no queda habilitado.
- [x] 1.3 Añadir fixtures sintéticos para ES, PT y EN y verificar que validan el contrato sin declarar completos los diccionarios posteriores ni acceder a red, TSV o MP3.
- [x] 1.4 Documentar la tabla de normalización, países multilingües, fallback `en-US`, ausencia de GPS/IP/almacenamiento de país y la frontera FIFO `#53 → #58 → #59 → #62 → #67 → #68`; verificar la documentación con revisión de trazabilidad al issue #59.

## 2. Selector accesible y evento de cambio

- [x] 2.1 Implementar un único modelo/renderizador de selector reutilizable en encabezado y ajustes con endónimos `Español`, `Português (Brasil)` y `English`, estado de locale completo/incompleto y operación por teclado, toque y lector de pantalla; verificar nombres, foco, estado y activación con pruebas unitarias de contrato.
- [x] 2.2 Conectar selección manual y activación al runtime sin alterar el juego invitado, `language: es`, `<html lang="es">`, fallback textual ni enlace exacto de familias; verificar regresiones de `tests/i18n-contract.test.js` y `tests/i18n-contract-e2e.test.js`.
- [x] 2.3 Emitir el evento local de cambio de idioma con metadatos lógico/efectivo después de una activación válida y verificar que no inicia audio real ni implementa cancelación de narración de #69.
- [x] 2.4 Retirar o actualizar únicamente las rutas y expectativas que prohibían el selector de idioma, conservar los consumidores i18n sustituidos y verificar ausencia de una segunda fuente de resolución mediante búsqueda y pruebas de regresión.

## 3. Preferencia aislada y continuidad

- [x] 3.1 Persistir la preferencia manual con una clave versionada derivada exclusivamente del namespace invitado o `profileId` canónico, con degradación en memoria ante storage bloqueado; verificar aislamiento invitado/perfil y no modificación de claves de checkpoint.
- [x] 3.2 Verificar recarga y continuación con checkpoint sintético, demostrando que preferencia, checkpoint, semilla, evaluación, recompensas, historial y progreso permanecen sin cambios; ejecutar `node --test tests/session-recovery.test.js tests/request-51-continuity.test.js tests/session-recovery-e2e.test.js` con datos locales.
- [x] 3.3 Verificar que cambio de perfil, cierre de sesión y respuestas tardías no cruzan preferencias ni datos de progreso; ejecutar las pruebas existentes de identidad y persistencia pertinentes con mocks locales y sin red externa.

## 4. QA integral local y evidencia

- [x] 4.1 Ejecutar el executor configurado en un navegador local para comprobar selector en encabezado/ajustes, teclado, toque, lector de pantalla observable, viewport móvil/tablet/escritorio, recarga y ausencia de overflow; registrar comandos, resultado y artefactos observables sin navegación pública.
- [x] 4.2 Ejecutar `npm run test:unit` y `npm run test:e2e` con red externa bloqueada y datos sintéticos; verificar específicamente resolver, fixtures, fallback textual, guest flow, selector y continuidad, y conservar la salida real de los comandos.
- [x] 4.3 Ejecutar `openspec validate --change "req-59-02-resolucion-y-selector-de-idioma" --strict` y corregir cualquier incumplimiento de estructura, escenarios Gherkin, dependencias o escenarios preexistentes conservados; registrar el resultado.
- [x] 4.4 Confirmar que el diff queda limitado al único Change OpenSpec y al código/tests/docs necesarios del issue #59, sin cambios de infraestructura, Pages, DNS, workflows, API común, otros repositorios, mini me, audio editorial ni despliegue; preparar la evidencia para el PR.
