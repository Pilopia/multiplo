# Design

## Context

La propuesta se apoya en el historial local y la progresión existentes, el contexto de perfil autorizado de #3 y el frontend estático HTML/CSS/JS. La API común es un contrato externo; el repositorio no crea backend, no cambia publicación y no puede asumir rutas de descarga o control de versión que el contrato no ofrece.

La frontera de datos será: juego invitado local → historial local; perfil UUID autorizado → historial local del perfil, outbox y operaciones con bearer. La UI y la lógica de la ronda seguirán siendo utilizables aunque el transporte, almacenamiento o audio falle.

## Goals / Non-Goals

**Goals:**

- Añadir un cliente de transporte inyectable y validadores de DTO para resumen, eventos e importación.
- Mantener namespaces separados, migración idempotente, outbox durable acotada y claves de evento estables.
- Hacer explícitos estados de autorización, conflictos, resultados parciales, red offline y respuestas tardías.
- Sincronizar y recuperar el checkpoint de una sesión autorizada mediante el contrato existente de sesiones, reanudación y checkpoint, sin inventar idempotencia de `POST /sessions` ni versionado de `PATCH checkpoint`.
- Probar todo con mocks locales, fixtures sintéticos y navegador local, sin red pública.

**Non-Goals:**

- Backend, base de datos, Worker/D1, panel familiar, descarga de eventos históricos o reconstrucción de snapshots.
- Semillas, planes, exclusión entre dispositivos o reconstrucción completa de sesiones; no se inventan idempotencia contractual de `POST /sessions` ni control de versión de `PATCH checkpoint`.
- Tratamiento real de datos infantiles, activación productiva, cambios de DNS/Pages/workflows o migración del endpoint legado.
- Cambios en reglas matemáticas, catálogo, Fola, assets o funcionalidades de #5 y #10–19.

## Decisions

### Cliente API pequeño e inyectable

Se añadirá una frontera de transporte que reciba `baseUrl`, `fetch` y reloj/UUID controlables por pruebas. Producción usará `https://api.pilopia.com`; los tests inyectarán un mock local. Esto permite probar contratos y estados HTTP sin navegación ni red real. Se descarta acoplar la UI a `fetch` global o introducir un SDK/framework externo.

### Outbox por namespace y evento inmutable

La outbox se almacenará bajo claves versionadas derivadas del contexto invitado o UUID canónico. Cada registro conservará payload, clave idempotente, origen, intentos acotados y estado (`pending`, `rejected` o equivalente); una respuesta aceptada o duplicada lo retira, mientras un rechazo queda revisable. La clave se genera antes del encolado y el contenido se valida antes de persistir. Se descarta una cola global porque podría contaminar perfiles.

### Importación explícita separada del envío normal

El invitado no usará `/events`; una acción adulta de importación aporta consentimiento y un mapeo estable. El botón de borrar origen será independiente y solo se habilitará tras éxito. Esto conserva recuperación ante resultados parciales y evita que una migración sea una eliminación implícita.

### Reconciliación conservadora

El resumen local y remoto se modelarán como versiones separadas. Un `409` crea un estado visible de conflicto, no una fusión aritmética. La reconciliación solo procesa eventos locales pendientes usando las respuestas del servidor y vuelve a leer el resumen; adoptar remoto o publicar local requiere confirmación explícita. Se descarta “last write wins” porque puede perder progreso.

### Validación de privacidad antes del transporte

Los DTO se validarán antes de entrar en la outbox y antes de enviarse: tipos, tamaños, enums, UUID, claves y campos prohibidos. El cliente no persistirá tokens ni secretos. Las fechas educativas solo se emitirán cuando sean fiables y en UTC. Se descarta limpiar payloads en el servidor o confiar en la API para proteger una cola local.

### Checkpoint de sesión dentro del contrato de #4

El cliente conservará localmente un checkpoint acotado de la sesión autorizada y lo sincronizará mediante las operaciones contractuales de `sessions`, `resume` y `checkpoint`. La recuperación solo aplicará un checkpoint que corresponda al perfil, producto y sesión activa seleccionados; un checkpoint ausente, inválido, revocado o de otro contexto se rechazará sin alterar el progreso local. La implementación no asumirá una operación de descarga de eventos históricos, idempotencia contractual de `POST /sessions` ni una versión para `PATCH checkpoint`.

## Risks / Trade-offs

- **[Cuota o JSON local corrupto]** → migración defensiva, límites explícitos y continuidad de la práctica en memoria.
- **[Cambios de perfil con solicitudes pendientes]** → generación de contexto, abortar cuando sea posible y descartar respuestas de generaciones anteriores.
- **[409 sin GET de eventos]** → conservar ambas versiones y declarar la reconciliación limitada; no afirmar historial remoto completo.
- **[Rechazos permanentes]** → conservarlos para revisión durante 90 días, con límites de 100 registros y 512 KiB por namespace, y descartarlos al vencer sin alterar progreso ni historial local.
- **[Contrato remoto evoluciona]** → validadores estrictos, `evidenceVersion`/versiones estables y pruebas de DTO; una incompatibilidad queda visible y no se convierte en pérdida local.

## Migration Plan

1. Leer el historial/progreso vigente sin reescribirlo y crear claves nuevas solo para outbox y mapeos por contexto.
2. Migrar de forma idempotente registros detallados al namespace autorizado, preservando invitado, fechas UTC y campos de primer intento; tratar agregados antiguos solo como resumen.
3. Proteger la sincronización detrás de un interruptor de activación apagado por defecto; mientras permanezca apagado, ningún flujo podrá emitir solicitudes reales a `https://api.pilopia.com`. La selección de perfil y la confirmación adulta son condiciones necesarias del flujo autorizado, pero no activan por sí solas el envío real; el modo invitado permanece intacto.
4. Verificar con mocks locales, pruebas unitarias y navegador local que el interruptor apagado no emite solicitudes reales ni activa tratamiento productivo; no activar llamadas remotas ni despliegue como parte de este Change.
5. Rollback: desactivar la UI/cliente de sincronización y conservar las claves nuevas sin tocar las claves locales de progresión e historial; la práctica continúa offline y el checkpoint local no se usa para alterar una sesión sin confirmación de contexto.
