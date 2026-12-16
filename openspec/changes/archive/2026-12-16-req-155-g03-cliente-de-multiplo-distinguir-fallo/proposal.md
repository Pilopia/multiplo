# Proposal

## Why

El arranque adulto ya contempla sesión, CSRF y transporte, pero sus fallos previstos pueden quedar reducidos a un diagnóstico ambiguo o a un estado de éxito incorrecto. Este incremento hace observable la diferencia entre sesión no disponible, configuración/servicio no disponible y error de conexión, manteniendo el juego invitado local como ruta segura cuando el remoto no está disponible.

El cambio responde al Request #155 (G03) y a los hallazgos H-API-01 y H-API-02, sin reinterpretar el 404 histórico como diagnóstico cierto ni cambiar el contrato de API.

## What Changes

- Clasificar en el cliente los errores contractuales y de transporte que pueden ocurrir al abrir la función remota adulta, incluidos los estados 401, 403, 423 y 429 y la ausencia de conexión, con mensajes breves y no técnicos.
- Mostrar un estado coherente y no exitoso cuando el stub devuelve un error; distinguir sesión no disponible, configuración/servicio no disponible y error de conexión sin afirmar una causa no demostrada por un 404 histórico.
- Evitar que tokens, CSRF, códigos, credenciales, URLs internas o detalles de transporte aparezcan en mensajes, interfaz, URL, almacenamiento o logs.
- Mantener el modo `Jugar gratis`, su namespace y progreso local; una indisponibilidad remota no debe iniciar un flujo adulto ni impedir que el niño inicie o continúe Aventura.
- Añadir cobertura negativa (fallo previo) y positiva, incluyendo E2E desde la entrada normal del adulto y el recorrido invitado local, con red externa bloqueada y stubs sintéticos.
- No cambiar endpoints, infraestructura, Pages, despliegue ni el contrato remoto.

## Capabilities

### New Capabilities

No se introduce una capacidad nueva; el cambio ajusta el contrato observable de identidad opcional existente.

### Modified Capabilities

- `optional-identity-and-profile-access`: distinguir estados de fallo del arranque adulto y degradar a invitado local sin revelar secretos ni afirmar diagnósticos no sustentados.

## Impact

- Cliente de identidad/superficie adulta y su clasificador de respuestas; no se modifica el servidor ni el contrato de API.
- Estado y copy de UI para errores de autenticación, configuración/servicio y red; el juego infantil conserva sus rutas y almacenamiento local.
- Pruebas unitarias/contractuales y E2E local con Chromium/Puppeteer o executor configurado, stubs controlados, red externa bloqueada y evidencia de no filtración de secretos.
- Dependencias de implementación: ninguna. La validación pre-PR1 es local; la validación staging posterior queda como evidencia CI del flujo autorizado y no se ejecuta aquí ni implica despliegue manual.
