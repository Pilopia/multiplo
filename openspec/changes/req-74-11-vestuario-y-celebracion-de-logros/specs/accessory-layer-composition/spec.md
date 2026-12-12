# Spec Delta

## MODIFIED Requirements

### Requirement: Mantiene el juego invitado y la frontera de producto
La composición SHALL ser opcional y SHALL exponer una pantalla o control accesible para equipar o quitar accesorios desbloqueados del perfil activo, sin convertirlo en una tienda ni en un paso obligatorio. No SHALL exigir una cuenta, una API, un backend propio, audio nuevo o una red externa. El juego invitado SHALL continuar funcionando aunque no haya accesorios desbloqueados o aunque el compositor no pueda persistir su estado visual.

#### Scenario: Juego sin vestuario
- **DADO** un niño invitado sin accesorios desbloqueados
- **CUANDO** inicia o continúa una actividad y atraviesa los estados visuales existentes
- **ENTONCES** juega sin que la ausencia de cosméticos bloquee el contenido educativo y sin que deba abrir el vestuario

#### Scenario: Validación local sin red
- **DADO** un servidor local con fixtures de accesorios y red externa bloqueada
- **CUANDO** se valida la composición y el rechazo de accesorios bloqueados
- **ENTONCES** las comprobaciones terminan usando únicamente recursos locales, mocks y datos sintéticos, sin llamadas a la API común, despliegue o navegación pública

#### Scenario: Equipa y quita con persistencia por perfil
- **DADO** un accesorio desbloqueado y un perfil activo
- **CUANDO** el jugador lo equipa, lo quita y recarga la aplicación
- **ENTONCES** el estado equipado se conserva para ese namespace, el desbloqueo no se pierde y otro perfil no lo hereda

#### Scenario: Continúa sin abrir el vestuario
- **DADO** una celebración de logro con un accesorio recién desbloqueado
- **CUANDO** el jugador elige continuar
- **ENTONCES** la actividad continúa sin abrir la superficie de vestuario ni cambiar el dominio pedagógico

