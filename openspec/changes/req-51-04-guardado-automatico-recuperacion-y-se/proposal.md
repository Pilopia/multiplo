# Proposal

## Why

El issue #51 necesita que un niño pueda cerrar, recargar o volver a abrir Múltiplo sin perder la última transición confirmada ni mezclar el progreso invitado con el de un perfil autorizado. La línea base ya contiene persistencia local, perfiles aislados y recuperación de sesiones; este incremento los integra mediante checkpoints automáticos versionados y una degradación honesta cuando el almacenamiento no está disponible, antes de abordar los incrementos FIFO posteriores.

## What Changes

- Introducir un checkpoint automático por namespace (`guest` o un `profileId` UUID validado) para cada transición confirmada de actividad, respuesta, pista, fase, logro o accesorio, incluyendo ciclo, actividad, semilla, estado, evidencia y operaciones pendientes.
- Recuperar únicamente el último checkpoint confirmado y continuar desde él sin botón de guardar, duplicación de resultados/evidencias ni castigo por una salida explícita que ofrezca volver luego.
- Separar completamente checkpoints, preferencias, progresión, historial y operaciones pendientes de invitado y perfiles; impedir que un contexto inválido abra o migre un namespace ajeno.
- Intentar una escritura previa a ocultar o cerrar cuando el navegador lo permita y mantener el juego en memoria cuando el almacenamiento esté corrupto, bloqueado o lleno, mostrando un aviso que no prometa persistencia inexistente.
- Hacer migraciones repetibles, conservadoras e idempotentes: preservar datos desconocidos, respaldos locales, desbloqueos, historial y preferencias sin duplicarlos ni destruirlos.
- Mantener la sincronización opcional, separada y condicionada a autorización adulta y capacidad operativa existente; usar solo las rutas y campos soportados por el contrato API, con cola offline deduplicada únicamente para operaciones autorizadas.
- Mantener `Jugar`/`Continuar` como acción infantil primaria y la cuenta/sincronización en el área adulta; no mostrar `Guardar mi progreso` como nombre de esa área.
- Registrar escenarios locales con mocks y datos sintéticos para fallos de almacenamiento, red, autorización, cuota, migración y aislamiento; no desplegar, llamar URLs públicas ni reabrir el preflight de audio de #60/#61.

## Capabilities

### New Capabilities

- `automatic-progress-checkpointing`: guardado automático, recuperación exacta, separación de namespaces, migración segura y continuidad en memoria para el delta AI-01 del issue #51.

### Modified Capabilities

- `optional-identity-and-profile-access`: sustituir la entrada adulta `Guardar mi progreso` por una superficie adulta separada para identidad y sincronización, conservando `Jugar gratis`, el namespace invitado, el flujo OAuth/acceso infantil y los perfiles aislados.
- `session-recovery-orchestration`: extender el checkpoint de sesión existente para que el guardado automático reutilice su plan inmutable, límite de `state`, `profileId`, `productId`, `sessionId` y marca terminal, sin crear un formato paralelo.

## Impact

- Frontend/PWA, almacenamiento local versionado, estado de sesión, recuperación de actividad, migración local y UI de continuidad/avisos.
- Se reutilizan los namespaces y contratos existentes de invitado/perfil, historial, progresión y sincronización; no se añade backend propio ni se modifica la API común.
- La sincronización, si ya está autorizada y habilitada operativamente, podrá consumir operaciones pendientes deduplicadas; sin autorización o red permanecerá local.
- QA: pruebas unitarias, integración y E2E locales con mocks, incluidas recarga/cierre, separación de perfiles, degradación de storage, migración repetida, red caída y respuestas 401/403/423/429/429; la ejecución del navegador corresponde al ejecutor configurado.
- Fuera de alcance: producción de audio, verificación Drive, nuevos endpoints o campos API, tratamiento real de datos infantiles, despliegue, infraestructura, otros repositorios y fases/recompensas de #52 en adelante.
