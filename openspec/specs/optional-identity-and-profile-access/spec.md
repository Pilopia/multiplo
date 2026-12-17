# optional-identity-and-profile-access Specification

## Purpose

Permite identidad opcional de adulto mediante Google, acceso infantil y selección aislada de perfiles autorizados, sin quitar el juego invitado ni guardar secretos en el navegador.

## Requirements

### Requirement: El acceso opcional conserva el juego invitado
La aplicación SHALL ofrecer `Jugar gratis` sin cuenta, API ni pérdida del namespace local invitado. La entrada opcional para identidad adulta, acceso infantil y sincronización SHALL vivir en una superficie adulta separada, abrirse solo mediante una acción adulta explícita y no SHALL llamarse `Guardar mi progreso`. SHALL conservarse el flujo OAuth de adulto, el acceso infantil, la selección aislada del `profileId` autorizado, las cookies host-only, la gestión de CSRF, los estados de sesión y la ausencia de administración familiar o escolar dentro de Múltiplo. Cerrar o volver desde esa superficie SHALL devolver al punto de Inicio que la abrió y SHALL restaurar el foco visible en su entrada.

#### Scenario: El invitado juega sin autenticación
- **GIVEN** un jugador invitado con nickname local opcional
- **WHEN** elige `Jugar gratis` y juega
- **THEN** no necesita cuenta ni API, el juego permanece libre, se conservan sus claves invitadas y no se copian automáticamente datos a un perfil

#### Scenario: Se abre la superficie única de acceso opcional
- **GIVEN** el jugador está en Inicio
- **WHEN** abre la opción de identidad o sincronización para adultos
- **THEN** se muestra una superficie adulta separada con las opciones explícitas `Continuar con Google (adulto)`, `Iniciar sesión infantil` y `Recuperar acceso infantil`, no usa el nombre `Guardar mi progreso` y no ofrece administración escolar o familiar dentro de Múltiplo

#### Scenario: El enlace de familias conserva el contrato vigente
- **GIVEN** la superficie adulta explica el registro o la autorización
- **WHEN** se presenta el enlace de familias
- **THEN** el href es exactamente `https://pilopia.com/familias/` y las reglas restantes de OAuth, acceso infantil, perfiles aislados y errores de identidad permanecen sin cambios

#### Scenario: El retorno adulto conserva el punto de partida
- **GIVEN** un adulto abre Opciones para adultos desde Inicio y el foco está en esa entrada
- **WHEN** cierra la superficie adulta o vuelve a Inicio
- **THEN** se muestra Inicio, el foco vuelve visiblemente a la entrada que abrió la superficie y las opciones adultas no se muestran dentro del juego infantil

### Requirement: El cliente inicia y completa OAuth Google con validación de estado en servidor
El cliente SHALL iniciar OAuth adulto mediante POST `/api/v1/auth/google/start` con el `redirectUri` exacto `https://pilopia.com/multiplo/` y `credentials: include`; el servidor SHALL emitir en `start` una cookie host-only de correlación, ligar el `state` a esa cookie y al navegador que inició el flujo, y rechazar fail-closed el callback sin esa cookie antes de intercambiar el `code`. El cliente SHALL navegar a `authorizationUrl` únicamente por acción voluntaria y completar el callback una sola vez. El cliente SHALL tomar `state` del propio callback y no conservar una copia cliente para compararlo; antes de enviar el callback solo comprobará el marcador no secreto `flujo-iniciado`. Si falta ese marcador, el cliente SHALL volver a invitado sin enviar `code` ni `state`; la presencia de la cookie host-only y la validación conjunta de `state`/cookie corresponden exclusivamente al servidor.

#### Scenario: Se inicia OAuth con redirect exacto y autorización validada
- **GIVEN** el usuario eligió explícitamente `Continuar con Google (adulto)` en la superficie de acceso
- **WHEN** el cliente envía `{redirectUri: "https://pilopia.com/multiplo/"}` a `/api/v1/auth/google/start` y recibe `{state,issuer,authorizationUrl}`
- **THEN** navega únicamente si `authorizationUrl` usa HTTPS y su origen coincide con el issuer/host de Google esperado; si no coincide, no navega, vuelve a invitado y ofrece reintentar, sin guardar una copia cliente del state

#### Scenario: Se completa OAuth una sola vez
- **GIVEN** el navegador regresa con `code` y `state` válidos
- **WHEN** el cliente procesa el retorno
- **THEN** toma `{code,state}` del propio callback, ejecuta `history.replaceState` antes de renderizar o registrar, envía ambos una sola vez a `/api/v1/auth/google/callback` para validación del servidor y recibe la identidad, sesión, expiración, versión de contrato y CSRF indicados por el contrato

#### Scenario: Se correlaciona el callback con navegador y pestaña iniciadores
- **GIVEN** la misma pestaña inició OAuth mediante `start` con `credentials: include`, el marcador no secreto vale `flujo-iniciado` y el navegador conserva la cookie host-only emitida por el servidor
- **WHEN** regresa un callback con `code` y `state`
- **THEN** el cliente envía `{code,state}` una sola vez con `credentials: include`, el servidor valida la pareja `state`/cookie ligada al navegador iniciador antes de intercambiar el `code`, y solo tras una respuesta válida el cliente cambia a sesión activa; si falta el marcador, el cliente vuelve a invitado sin enviar `code` ni `state`, y si falta la cookie el servidor rechaza fail-closed sin intercambiar el `code`

#### Scenario: Se rechaza un callback inválido o repetido
- **GIVEN** el OAuth fue cancelado, falla, carece de state, tiene state incorrecto, devuelve datos malformados o repite el callback
- **WHEN** el cliente procesa el retorno
- **THEN** vuelve a invitado, permite reintentar desde start, no entra en bucle y no guarda ni expone code, state, token o contraseña

### Requirement: Los secretos de autenticación permanecen efímeros
El cliente SHALL mantener `accessToken` y `csrfToken` únicamente en memoria, usar cookies host-only con `credentials: include`, usar bearer solo en operaciones protegidas y SHALL excluir tokens, códigos, contraseñas y CSRF de localStorage, URL y logs. `sessionStorage` SHALL contener como máximo un único marcador no secreto, cuyos únicos estados sean `flujo-iniciado`, `sesion-activa` y `cierre-local`; no SHALL contener `state`, `code`, tokens, `profileId`, CSRF ni contraseñas. El cliente SHALL delegar OAuth, PKCE y el SDK de Google al servidor.

#### Scenario: No se persisten secretos
- **GIVEN** se ejecuta cualquier flujo de autenticación o recuperación
- **WHEN** el cliente procesa tokens, códigos o contraseñas
- **THEN** no aparecen secretos en almacenamiento web, URL o logs, `sessionStorage` solo contiene el único marcador no secreto con uno de los estados permitidos (`flujo-iniciado`, `sesion-activa` o `cierre-local`) y los tokens permanecen solo en memoria

### Requirement: El login infantil selecciona solamente la identidad recibida
El cliente SHALL enviar credenciales infantiles al endpoint `/api/v1/auth/child`, seleccionar automáticamente únicamente el `profileId` recibido y no enumerar ni mostrar otros perfiles.

#### Scenario: Se inicia sesión infantil simulada
- **GIVEN** existe un login infantil simulado con username y password
- **WHEN** el cliente envía `{username,password}` a `/api/v1/auth/child`
- **THEN** recibe `{profileId,accessToken,expiresIn,sessionId,csrfToken}`, selecciona ese profileId y no enumera otros perfiles

### Requirement: El adulto selecciona explícitamente un perfil autorizado
Un adulto autenticado SHALL consultar `/api/v1/profiles` con bearer, interpretar `id` como UUID canónico e `identifier` como etiqueta autorizada, sin asumir email, nombre u otros campos, y SHALL seleccionar un único perfil antes de usar su namespace.

#### Scenario: Se selecciona un perfil entre varios
- **GIVEN** un adulto autenticado y una respuesta `{profiles:[{id,identifier,createdAt}]}`
- **WHEN** el adulto selecciona un perfil
- **THEN** solo se carga el perfil elegido y no se selecciona automáticamente ningún menor

#### Scenario: No hay perfiles autorizados
- **GIVEN** `/api/v1/profiles` devuelve una lista vacía
- **WHEN** el adulto recibe el resultado
- **THEN** se explica que no hay perfiles, se ofrece juego invitado o el enlace voluntario `https://pilopia.com/familias/`, y no se crea ningún perfil

### Requirement: La sesión se recupera, renueva y revoca con límites explícitos
Tras recargar con cookies host-only, el cliente SHALL consultar un único marcador no secreto en `sessionStorage`, cuyos estados permitidos sean `flujo-iniciado`, `sesion-activa` y `cierre-local`: sin marcador SHALL permanecer invitado sin solicitudes de autenticación; con `flujo-iniciado` SHALL permitir únicamente procesar el callback iniciado en esa pestaña, sin refresh; con `sesion-activa` SHALL obtener CSRF y ejecutar como máximo una operación concurrente de refresh usando `X-CSRF-Token`; con `cierre-local` SHALL bloquear la restauración automática. La respuesta de refresh, o una consulta autorizada equivalente, SHALL devolver el `profileId` de la sesión activa cuando exista un contexto infantil o de perfil; el cliente SHALL restaurar identidad y `profileId` y abrir el namespace aislado solo después de recibirlo. Si no recibe `profileId` cuando el contexto lo requiere, SHALL tratar la sesión como no recuperada, no abrir ningún namespace de perfil ni presentarla como restaurada, y volver a un estado seguro de invitado o selección autorizada. No habrá reintentos indefinidos. Al cerrar sesión SHALL intentar revoke con bearer y CSRF, limpiar memoria e interfaz incluso con fallo de red, fijar el marcador de cierre local y no restaurar automáticamente la sesión cerrada.

#### Scenario: Se refresca una sesión tras recargar y restaura su namespace
- **GIVEN** existe una sesión válida en cookies host-only y el marcador no secreto indica sesión activa
- **WHEN** el navegador se recarga
- **THEN** ejecuta GET `/api/v1/auth/csrf` y una única operación de refresh, POST `/api/v1/auth/refresh` usa `X-CSRF-Token` y recibe token renovado, `csrfToken` y el `profileId` de la sesión activa, y solo después restaura identidad, `profileId` y el namespace aislado correspondiente

#### Scenario: No se presenta una sesión recuperada sin profileId
- **GIVEN** el refresh o una consulta autorizada devuelve tokens válidos pero no devuelve el `profileId` requerido por la sesión activa
- **WHEN** termina la recuperación tras recargar
- **THEN** el cliente no presenta la sesión como recuperada, no abre ni consulta un namespace de perfil, limpia el contexto incompleto y ofrece invitado o selección autorizada sin reintentos indefinidos

#### Scenario: Se evita el doble refresh
- **GIVEN** dos consumidores detectan simultáneamente una sesión que requiere refresh
- **WHEN** ambos solicitan renovación
- **THEN** comparten como máximo una operación de refresh por sesión y no reintentan indefinidamente

#### Scenario: El invitado no consulta autenticación al cargar
- **GIVEN** no existe un marcador en `sessionStorage`
- **WHEN** el navegador carga la aplicación como invitado
- **THEN** permanece en modo invitado y no ejecuta solicitudes de CSRF, refresh ni otra autenticación

#### Scenario: El callback solo se procesa con flujo iniciado
- **GIVEN** el marcador único de `sessionStorage` vale `flujo-iniciado` y la misma pestaña regresa con `code` y `state`
- **WHEN** el cliente procesa el retorno OAuth
- **THEN** puede enviar `{code,state}` una sola vez con `credentials: include` cuando el marcador lo autoriza; el servidor exige la cookie host-only y valida `state` antes de intercambiar el `code`, el cliente cambia el marcador a `sesion-activa` solo si la autenticación termina correctamente y elimina el estado de flujo ante cancelación, rechazo, invalidez o repetición

#### Scenario: Logout limpia aunque falle la red
- **GIVEN** hay bearer y CSRF en memoria
- **WHEN** el usuario cierra sesión y `/api/v1/auth/revoke` falla
- **THEN** se limpian memoria e interfaz, se fija el marcador de cierre local, no se afirma revocación remota confirmada y no se restaura automáticamente la sesión en esa pestaña

### Requirement: La indisponibilidad de identidad degrada a juego local
La capa de identidad SHALL conservar el progreso local y ofrecer invitado cuando la API devuelve 423 o falla la red, SHALL limpiar la sesión en 401 o 403 y SHALL mostrar espera sin reintento agresivo en 429. Al abrir la función remota adulta, el cliente SHALL distinguir entre sesión no disponible, configuración o servicio no disponible y error de conexión usando únicamente la respuesta contractual o el hecho observable de transporte. Un 404 histórico o una respuesta que no permita confirmar la causa SHALL presentarse como indisponibilidad no determinada, nunca como diagnóstico cierto. Los estados de error SHALL ser no exitosos, no SHALL iniciar el flujo adulto automáticamente ni SHALL impedir iniciar o continuar la aventura invitada local. Los mensajes, URL, almacenamiento y logs visibles al cliente SHALL excluir tokens, CSRF, códigos, credenciales, URLs internas y detalles técnicos innecesarios.

#### Scenario: API indisponible
- **GIVEN** el usuario intenta ingresar
- **WHEN** la API devuelve 423 o falla la red
- **THEN** se informa la indisponibilidad infantil cuando corresponda y se ofrece juego local sin perder progreso

#### Scenario: Sesión no autorizada o limitada
- **GIVEN** una operación protegida recibe 401, 403 o 429
- **WHEN** la capa procesa la respuesta
- **THEN** limpia sesión para 401/403 y muestra una espera sin reintento agresivo para 429

#### Scenario: Fallo adulto clasificado sin afirmar una causa no demostrada
- **GIVEN** un adulto abre la función remota y un stub controlado devuelve 401, 403, 423, 429, un 404 histórico o un error de transporte
- **WHEN** el cliente procesa la respuesta
- **THEN** muestra respectivamente un estado coherente de sesión, servicio/configuración, espera limitada o conexión; para el 404 o una causa no confirmable comunica indisponibilidad no determinada, no muestra éxito ni expone el diagnóstico técnico

#### Scenario: Un fallo remoto conserva el recorrido invitado
- **GIVEN** el juego está disponible como invitado y el servicio remoto no está disponible
- **WHEN** el niño inicia Aventura desde la entrada normal
- **THEN** juega localmente con su progreso y namespace intactos, sin iniciar el flujo adulto ni perder el avance

#### Scenario: El error no revela secretos ni URLs internas
- **GIVEN** un stub devuelve un cuerpo con campos de token, CSRF, credencial, código o URL interna
- **WHEN** el cliente muestra y registra el estado del fallo
- **THEN** el texto visible y los logs no contienen esos valores ni la URL interna, y el estado no se presenta como éxito

### Requirement: Los cambios de contexto aíslan y cancelan trabajo anterior
Al cambiar usuario, perfil o cerrar sesión, el cliente SHALL incrementar la generación de contexto, abortar solicitudes anteriores, limpiar datos visibles correspondientes y separar namespace UUID de perfil de progresión, fallos, historial y sesión.

#### Scenario: Cambio rápido de perfil
- **GIVEN** hay un contexto activo con una solicitud pendiente
- **WHEN** el adulto cambia de perfil o cierra sesión
- **THEN** se incrementa la generación, se aborta la solicitud anterior, se limpian los datos visibles y los namespaces permanecen aislados

#### Scenario: Respuesta tardía de generación anterior
- **GIVEN** llega una respuesta de perfil perteneciente a una generación anterior
- **WHEN** el contexto actual ya cambió
- **THEN** la respuesta no se muestra ni se persiste en el contexto nuevo

### Requirement: Las claves locales derivan del contexto y no mezclan perfiles
La progresión, los fallos y el historial SHALL derivar sus claves de `localStorage` desde el contexto activo. El contexto invitado SHALL conservar las claves vigentes `multiplo_progression_v1`, `multiplo_failed_operations` y `multiplo_learning_history_v1`; un contexto de perfil SHALL usar un prefijo separado que incorpore únicamente un `profileId` UUID canónico validado, por ejemplo `multiplo_profile_<profileId>_`, para las claves equivalentes. El cliente SHALL rechazar un `profileId` ausente o no válido antes de construir claves, y un contexto SHALL no leer, escribir, migrar ni borrar las claves de invitado ni las de otro perfil.

#### Scenario: El invitado conserva sus claves actuales
- **GIVEN** el jugador está en contexto invitado y existen `multiplo_progression_v1`, `multiplo_failed_operations` y `multiplo_learning_history_v1`
- **WHEN** guarda o carga progresión, fallos o historial
- **THEN** usa esas claves actuales sin crear un prefijo de perfil ni consultar datos de identidad

#### Scenario: Un perfil usa claves con UUID validado
- **GIVEN** la sesión activa recibió un `profileId` UUID canónico validado
- **WHEN** el perfil guarda o carga progresión, fallos o historial
- **THEN** usa únicamente las claves bajo `multiplo_profile_<profileId>_`, sin leer ni escribir las claves invitadas ni las de otro UUID

#### Scenario: Un contexto inválido no abre almacenamiento de perfil
- **GIVEN** el contexto no tiene `profileId` o el valor no es un UUID canónico válido
- **WHEN** se intenta restaurar o cambiar a un perfil
- **THEN** no se construye ninguna clave de perfil, no se consulta ni modifica almacenamiento de otro contexto y se vuelve a invitado o a selección autorizada

### Requirement: La recuperación infantil valida y maneja respuestas sin cuerpo
El cliente SHALL aceptar contraseñas de 8 a 64 caracteres, incluidos espacios permitidos, y ofrecer una superficie de recuperación infantil donde el adulto introduzca manualmente el token y la nueva contraseña. El cliente SHALL enviar token y password a `/api/v1/auth/child/recovery` sin incluir el token en la URL, sin guardarlo en almacenamiento web ni logs, sin solicitárselo al menor y sin enviar email o SMS. SHALL tratar 204 como respuesta sin JSON, limpiar el formulario y ofrecer iniciar sesión sin autenticar automáticamente; SHALL diferenciar `RECOVERY_UNAVAILABLE`, `INVALID_PASSWORD`, 423 y 429.

#### Scenario: El adulto introduce manualmente el token sin exponerlo
- **GIVEN** el adulto obtuvo el token fuera de Múltiplo y el menor está en la superficie de recuperación infantil
- **WHEN** el adulto introduce manualmente el token y una contraseña válida y confirma la recuperación
- **THEN** el cliente envía ambos al endpoint autorizado, no pide el token al menor y el token no aparece en URL, `localStorage`, `sessionStorage` ni logs

#### Scenario: Recuperación exitosa sin cuerpo
- **GIVEN** el adulto introdujo manualmente el token obtenido fuera de Múltiplo y el formulario tiene una contraseña válida
- **WHEN** la API responde 204 a la recuperación
- **THEN** el cliente no intenta parsear JSON, limpia el formulario, ofrece iniciar sesión y no autentica automáticamente al menor

#### Scenario: Recuperación rechazada
- **GIVEN** la API responde 400 `RECOVERY_UNAVAILABLE`, 400 `INVALID_PASSWORD`, 423 o 429
- **WHEN** termina la recuperación
- **THEN** muestra el mensaje uniforme o permite corregir la contraseña según el código, y aplica la política de espera correspondiente

### Requirement: El enlace voluntario a familias no solicita datos infantiles
Cuando se explica el registro directo, la aplicación SHALL presentar `https://pilopia.com/familias/` como enlace de autorización y alta, sin navegar durante pruebas ni solicitar datos infantiles antes del consentimiento.

#### Scenario: Se presenta el enlace de familias
- **GIVEN** se explica el registro directo a un adulto
- **WHEN** se presenta la ayuda de alta
- **THEN** el href es exactamente `https://pilopia.com/familias/`, no se navega en pruebas y no se solicitan datos infantiles antes del consentimiento

### Requirement: El área adulta y sus mensajes operan en es-419, pt-BR y en-US
La entrada adulta, el área para adultos, sus formularios de acceso y recuperación infantil, la selección de perfiles autorizados, el panel de sincronización voluntaria y los mensajes de estado, error de identidad (401/403/423/429/red), cierre de sesión y recuperación SHALL resolverse mediante el catálogo i18n en `es-419`, `pt-BR` y `en-US`. Esta localización SHALL conservar intactos el acceso invitado gratuito, el enlace exacto `https://pilopia.com/familias/`, el retorno a Inicio con restauración del foco, el aislamiento de namespaces y la ausencia de secretos en almacenamiento o logs.

#### Scenario: Recorrido del área adulta en los tres locales
- **DADO** cada locale operativo (`es-419`, `pt-BR` y `en-US`)
- **CUANDO** se abre el área adulta desde Inicio, se consultan sus opciones, formularios, perfiles y mensajes de estado o error
- **ENTONCES** todos los textos visibles y accesibles se muestran en el locale activo sin cadenas de otro idioma, sin menciones visibles o accesibles de «Fola», conservando `https://pilopia.com/familias/` y devolviendo el foco a la entrada adulta al cerrar
