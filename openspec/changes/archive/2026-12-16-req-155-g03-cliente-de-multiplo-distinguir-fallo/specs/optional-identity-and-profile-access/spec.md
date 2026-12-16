# Spec Delta

## MODIFIED Requirements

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
