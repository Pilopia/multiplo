# Spec Delta

## MODIFIED Requirements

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
