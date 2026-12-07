# Tasks

## 1. Contrato y frontera cliente

- [x] 1.1 Inventariar los módulos actuales de Inicio, almacenamiento local, navegación y pruebas, y definir el punto de integración sin tocar Pages/DNS/workflows; verificar el inventario en una nota de implementación y mantener los tests existentes sin cambios de comportamiento.
- [x] 1.2 Implementar el adaptador de API con base URL y transporte inyectables para start/callback, child, profiles, csrf/refresh/revoke y recovery; verificar con fixtures locales que cada request usa método, ruta, payload, bearer, CSRF y `credentials: include` del contrato.
- [x] 1.3 Implementar el estado de sesión efímero y la máquina de contexto con generación, AbortController y namespaces separados; derivar las claves de `localStorage` de progresión, fallos e historial desde el contexto, conservando para invitado `multiplo_progression_v1`, `multiplo_failed_operations` y `multiplo_learning_history_v1`, y usando para perfiles un prefijo con `profileId` UUID canónico validado; verificar que cambio de usuario/perfil/logout aborta trabajo anterior, descarta respuestas tardías y que ningún perfil lee o escribe claves invitadas u otro perfil.

## 2. Entrada invitada y OAuth adulto

- [x] 2.1 Añadir a Inicio `Jugar gratis` y `Guardar mi progreso`; hacer que este último abra una única superficie con `Continuar con Google (adulto)`, `Iniciar sesión infantil` y `Recuperar acceso infantil`, preservando las claves y el flujo invitado existentes; verificar en navegador local que jugar gratis no emite solicitudes de autenticación y conserva responsive/foco.
- [x] 2.2 Implementar start OAuth con redirect exacto únicamente al elegir `Continuar con Google (adulto)`, enviar `credentials: include`, y validar que `authorizationUrl` use HTTPS y que su origen coincida con el issuer/host de Google esperado; tras start válido, escribir únicamente el marcador `flujo-iniciado` sin retener cliente de `state`; verificar con mock local el payload `{redirectUri: "https://pilopia.com/multiplo/"}`, la respuesta `{state,issuer,authorizationUrl}`, que el servidor emite la cookie host-only, el marcador permitido, rechazo de un origen no confiable con ausencia del marcador de flujo y ausencia de navegación real.
- [x] 2.3 Implementar callback adulto tomando `code` y `state` del propio callback únicamente cuando el marcador único vale `flujo-iniciado`, enviarlos una sola vez con `credentials: include`, y dejar en el servidor la exigencia fail-closed de la cookie host-only, la vinculación de `state` al navegador iniciador y el rechazo antes del intercambio del `code`; aplicar `history.replaceState` temprano, consumo único, transición a `sesion-activa` solo tras éxito, eliminación del estado de flujo ante fallo y fallback invitado. Verificar callbacks cancelados, inválidos, malformados o de otra pestaña sin enviar `code`/`state`, y callbacks sin cookie rechazados por el servidor antes del intercambio, además de callbacks repetidos sin code/state/token/contraseña en URL, storage o logs.

## 3. Login infantil, perfiles y recuperación

- [x] 3.1 Implementar login infantil con selección automática exclusiva del profileId recibido y tokens en memoria; verificar fixture sintético de éxito y que no se enumera ni muestra ningún perfil adicional.
- [x] 3.2 Implementar listado adulto de perfiles con interpretación estricta de `id`, `identifier` y `createdAt`, selección explícita única y lista vacía; verificar perfiles múltiples, campos extra ignorados, no selección automática y enlace exacto a familias sin creación.
- [x] 3.3 Implementar recuperación infantil con una superficie donde el adulto introduzca manualmente el token obtenido fuera de Múltiplo, validación de 8–64 caracteres con espacios permitidos, respuesta 204 sin parseo ni auto-login y errores `RECOVERY_UNAVAILABLE`, `INVALID_PASSWORD`, 423 y 429; verificar con fixtures locales que no se solicita el token al menor, no aparece en URL, storage o logs, y que el formulario se limpia con los mensajes/políticas correctos.

## 4. Sesión, errores y aislamiento

- [x] 4.1 Implementar la máquina del único marcador no secreto de `sessionStorage` con estados `flujo-iniciado`, `sesion-activa` y `cierre-local`: sin marcador no hacer solicitudes de autenticación, con `flujo-iniciado` permitir solo el callback de esa pestaña, con `sesion-activa` usar GET CSRF y refresh coordinado con límite de una operación concurrente, exigir que refresh o una consulta autorizada devuelva `profileId`, restaurar identidad y namespace solo después de validarlo, y con cierre local bloquear restauración; verificar transiciones, doble refresh, recuperación con `profileId`, ausencia de `profileId` sin sesión presentada ni namespace abierto, expiración, 401/403, 423, 429 y red sin bucles ni reintentos agresivos.
- [x] 4.2 Implementar logout best-effort con revoke, limpieza inmediata aun con red fallida, marcador de cierre local y bloqueo de restauración automática en la pestaña; verificar que solo se comunica revocación remota cuando existe confirmación.
- [x] 4.3 Integrar el manejo uniforme de indisponibilidad para ofrecer juego local y preservar progreso invitado; verificar 423, error de red, 401, 403 y 429 desde la interfaz observable.
- [x] 4.4 Auditar todos los flujos de autenticación y recuperación para impedir secretos en localStorage, URL y logs, permitiendo únicamente un marcador no secreto en sessionStorage con los tres estados autorizados, y asegurar bearer/CSRF solo donde corresponde; verificar mediante pruebas de inspección de storage, URL y logger mock.

## 5. Regresión de producto y documentación

- [x] 5.1 Verificar Fola con texto de respaldo, tolerancia a fallos de audio/almacenamiento y las invariantes pedagógicas de tabla 1, tablas 2–10, estrellas 0–4, desbloqueos no regresivos y ausencia de tabla 11; usar las suites existentes y registrar resultados reales.
- [x] 5.2 Actualizar únicamente los documentos normativos afectados (MVP, visión, arquitectura, decisiones, roadmap, trazabilidad, configuración y AGENTS cuando corresponda) para reflejar identidad opcional sin habilitar tratamiento real ni reescribir historia; verificar coherencia documental y referencias a Request #3.
- [x] 5.3 Integrar pruebas unitarias y de navegador local para login adulto/infantil, perfiles, callback, recarga, doble refresh, logout, cambio rápido, recovery 204, errores y secreto ausente; verificar que no hay navegación pública ni llamadas remotas en los mocks.

## 6. Validación y evidencia del Change

- [x] 6.1 Preparar el artefacto Fola fijado mediante `npm run prepare:fola` y validar el SHA-256 y manifiesto exactos, o registrar el fallo real de preparación sin sustituirlo por PASS ficticio; verificar que no se consulta el repositorio histórico.
- [x] 6.2 Ejecutar, cuando exista lockfile, `npm ci`, seguido de `npm run prepare:fola`, `npm run build:pages`, `npm test` y `npm run test:e2e` con navegador local; registrar comandos, códigos de salida y cualquier limitación sin desplegar.
- [x] 6.3 Inspeccionar scripts y cambios para confirmar que solo `dist/pages` queda en el allowlist de Pages y que no hay credenciales, `--remote`, llamadas públicas ni dependencias pesadas; verificar mediante revisión de diff e inventario de scripts.
- [x] 6.4 Completar la matriz de trazabilidad del Change y el PR con escenarios a pruebas, resultados, limitaciones reales y capturas locales de UI cuando correspondan; verificar que ninguna tarea se marque completa sin evidencia y que OpenSpec quede listo para Verify.
