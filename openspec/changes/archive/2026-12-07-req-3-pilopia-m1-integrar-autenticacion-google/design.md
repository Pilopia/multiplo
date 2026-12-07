# Design

## Context

La línea base es un frontend HTML/CSS/JavaScript ligero con juego invitado y progreso local. Este Change añade una frontera cliente para identidad opcional contra la API común; no añade servidor, almacenamiento durable de sesión, sincronización pedagógica ni cambios de publicación. Las rutas, el dominio de API y los contratos de respuesta están fijados por el Request #3 y se probarán con mocks locales.

## Goals / Non-Goals

**Goals:**

- Integrar los flujos adulto Google, login infantil, perfiles, recuperación, refresh, logout y degradación segura.
- Mantener el juego invitado sin solicitudes de autenticación y aislar por generación todos los contextos.
- Hacer verificables la ausencia de secretos persistidos, la idempotencia del callback y el límite de refresh.
- Reutilizar la superficie Inicio, el almacenamiento local y la voz/texto existentes sin alterar las reglas pedagógicas.

**Non-Goals:**

- No implementar backend propio, SDK de Google, PKCE en cliente, portal familiar, administración de perfiles o sincronización de progreso (#4).
- No navegar a Google, familias, sitios públicos ni `api.pilopia.com` durante pruebas; la navegación se simula localmente.
- No cambiar Pages, DNS, proxy, base path, workflows, infraestructura, assets Fola o reglas de tablas 1–10.

## Decisions

### 1. Adaptador de API inyectable y estado de sesión en memoria

Se introducirá una capa cliente pequeña con base URL configurable y transporte inyectable. La aplicación consumirá contratos explícitos para start/callback, child, profiles, csrf/refresh/revoke y recovery; los tests sustituirán el transporte con fixtures sintéticos. El estado efímero contendrá tokens, identidad seleccionada, `profileId`, CSRF y generación, y se descartará al cerrar sesión o recargar. Tras recargar, refresh o una consulta autorizada equivalente deberá devolver el `profileId` de la sesión activa cuando corresponda; el cliente restaurará identidad y ese `profileId` antes de abrir el namespace aislado. Si falta el `profileId` requerido, la sesión no se considerará recuperada y no se abrirá ningún namespace de perfil. No conservará una copia cliente de `state`: el servidor valida el `state` de OAuth y el cliente enviará al callback el valor tomado de los parámetros del propio retorno. Habrá un único marcador no secreto en `sessionStorage`, con valor `flujo-iniciado`, `sesion-activa` o `cierre-local`; nunca contendrá tokens, `profileId`, CSRF, códigos ni contraseñas. Sin marcador, la aplicación permanece invitada y no solicita autenticación.

La capa de persistencia recibirá el contexto ya validado y derivará de forma determinista las claves de progresión, fallos e historial: el invitado conserva `multiplo_progression_v1`, `multiplo_failed_operations` y `multiplo_learning_history_v1`; un perfil usa un prefijo `multiplo_profile_<profileId>_` con UUID canónico validado. La validación ocurre antes de leer o escribir `localStorage`, por lo que ningún perfil puede acceder a datos invitados o de otro perfil.

Alternativas rechazadas: llamar `fetch` directamente desde cada vista (duplica seguridad y manejo de errores) o introducir un framework/SDK de autenticación (aumenta peso y viola la delegación del servidor).

### 2. Máquina de contexto con generaciones y AbortController

Cada cambio de invitado, usuario, perfil o logout incrementará una generación y abortará solicitudes asociadas a la anterior. Cada respuesta comparará su generación antes de actualizar UI o persistencia local. Los namespaces se derivarán de un identificador estable de invitado o UUID de perfil, pero el namespace de identidad quedará separado de progresión, fallos, historial y sesión.

Alternativas rechazadas: confiar solo en el orden de promesas o limpiar UI sin cancelar (permite que una respuesta tardía contamine el contexto nuevo).

### 3. OAuth server-managed y limpieza temprana de URL

El cliente solicitará start solo cuando el usuario elija explícitamente `Continuar con Google (adulto)` dentro de la superficie de acceso abierta por `Guardar mi progreso`, usando `credentials: include`. Solo después de aceptar la respuesta de start escribirá el único marcador con estado `flujo-iniciado`; ese valor representa que la misma pestaña inició el flujo y no contiene ni deriva una copia de `state`. El servidor emitirá una cookie host-only de correlación y ligará a ella el `state` del flujo. Antes de navegar, el cliente verificará que `authorizationUrl` use HTTPS y que su origen coincida con el `issuer`/host de Google esperado; ante cualquier discrepancia eliminará el estado de flujo, volverá a invitado y ofrecerá reintentar. Tomará `code` y `state` de los parámetros del propio callback, ejecutará `history.replaceState` antes de cualquier renderizado o logging y solo enviará ambos una vez cuando el marcador valga `flujo-iniciado`; no intentará leer ni verificar la cookie host-only. El callback se enviará con `credentials: include` y el servidor rechazará fail-closed, antes de intercambiar el `code`, cualquier solicitud sin la cookie o con `state` no ligado a ella y al navegador iniciador. Tras una respuesta válida el cliente cambia el marcador a `sesion-activa`; ante cancelación, rechazo, invalidez o repetición elimina el estado de flujo y vuelve a invitado. Google, intercambio de code, cookies host-only y PKCE permanecen del lado servidor.

Alternativas rechazadas: SDK Google, code/token en storage o PKCE JavaScript; todos amplían la superficie de secretos y contradicen el contrato autorizado.

### 4. Refresh coordinado y logout best-effort

La aplicación mantendrá un único marcador no secreto en `sessionStorage` y aplicará estas transiciones: escribe `flujo-iniciado` solo tras iniciar OAuth con éxito; cambia a `sesion-activa` tras autenticar correctamente; cambia a `cierre-local` al cerrar sesión; y elimina el marcador de flujo si el callback falla, se cancela o se repite. En una carga inicial sin marcador, o con `flujo-iniciado` o `cierre-local`, el invitado no ejecutará solicitudes de autenticación; `flujo-iniciado` solo autoriza procesar el callback correspondiente, no refresh. Solo con `sesion-activa` solicitará CSRF y usará una promesa compartida por sesión para impedir refresh concurrente; la respuesta de refresh deberá incluir el `profileId` activo cuando la sesión requiera un namespace de perfil. El cliente restaurará ese namespace solo tras validar el `profileId`; si falta, descartará el contexto incompleto y ofrecerá invitado o selección autorizada sin presentar la sesión como restaurada. El marcador de cierre local bloquea la restauración automática. Los códigos 401/403 limpian sesión; 423 y red ofrecen invitado; 429 muestra espera sin bucle. Logout limpia inmediatamente, intenta revoke con bearer y CSRF y comunica solo la confirmación que el servidor entregue.

Alternativa rechazada: reintento automático ilimitado, que produciría tormentas de solicitudes y una UX no determinista.

### 5. Recuperación 204 sin parseo

Recovery expondrá un formulario para que el adulto introduzca manualmente el token obtenido fuera de Múltiplo; el token no viajará en la URL ni se persistirá en storage o logs, y nunca se solicitará al menor. Tratará el status 204 como éxito sin leer JSON. Validará longitud de contraseña en cliente, enviará solo el contrato autorizado y no autenticará automáticamente al menor. Los errores semánticos se mapearán a mensajes uniformes y los errores de espera seguirán la política común.

### 6. Validación proporcional y local

Se añadirán pruebas unitarias de transporte/estado y pruebas de navegador local con mocks para navegación, viewport, recarga, cambio rápido y ausencia de secretos. El ejecutor configurado correrá `npm run test:e2e` y los checks de navegador declarados; no se asignarán estas comprobaciones al operador ni a validación humana física. La suite existente de juego, Fola, responsive y publicación seguirá siendo regresión.

## Risks / Trade-offs

- [Cookies o CORS incompatibles en operación] → usar `credentials: include`, conservar el origen/base URL configurables y dejar la verificación real fuera del QA local; documentar la limitación.
- [Respuesta tardía después de cambio de perfil] → AbortController más comparación obligatoria de generación antes de cada efecto visible o persistente.
- [Callback repetido por refresh del navegador] → `replaceState` temprano y marca de callback consumido en memoria; fallback invitado si falta correlación.
- [Fallo de red durante revoke] → limpiar localmente siempre y distinguir “sesión local cerrada” de “revocación remota confirmada”.
- [Regresión del juego invitado o almacenamiento local] → prueba explícita de cero solicitudes de auth al jugar gratis y pruebas de namespaces/reglas pedagógicas existentes.
- [Cambios futuros de contrato API] → encapsular endpoints y fixtures en el adaptador, sin inventar campos más allá de los contratos del issue.

## Migration Plan

No hay migración de datos ni despliegue en este Change. En Apply se añadirá la superficie y el adaptador detrás de la entrada opcional; el camino invitado seguirá siendo el fallback. En rollback se retira la entrada de identidad y el adaptador sin tocar las claves ni los datos locales del invitado. La incorporación de specs canónicas solo ocurrirá mediante sync/archive después de implementación y verificación.
