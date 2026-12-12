# Spec Delta

## ADDED Requirements

### Requirement: La matriz asocia eventos de aventura a locuciones canónicas

La documentación editorial SHALL cubrir cada evento de aventura existente de saludo, regreso, fase, plantilla de #52, pista, acierto, error, estrategia, reto, omisión y cierre, y SHALL exportar una fila con evento, plantilla, locale, ID canónico, texto equivalente, contexto y estado. La resolución SHALL consumir los contratos reales de #53 y el TSV canónico como insumo editorial independiente, sin sustituir el texto visible ni generar clips.

#### Scenario: Mapea un evento existente
- **DADO** un evento real de aventura y una fila editorial válida de su locale activo
- **CUANDO** se valida y exporta la matriz
- **ENTONCES** la fila conserva el evento, plantilla, locale, ID canónico, texto equivalente, contexto y estado, sin modificar el texto de UI ni crear audio

#### Scenario: Conserva los límites de audio durante el mapeo
- **DADO** el inventario aprobado y las referencias editoriales del TSV y de la carpeta MP3
- **CUANDO** se prepara o valida la matriz
- **ENTONCES** no se cuentan nuevamente los MP3, no se descargan ni reproducen, no se producen ni sintetizan clips y el transporte o integridad de MP3 queda fuera hasta #75–78

### Requirement: Las discrepancias editoriales son concretas y no inventan asociaciones

La validación SHALL registrar toda fila cuyo evento no exista, cuyo ID no esté asociado o cuyo texto/locale no pueda resolverse con el contrato, identificando evento, ID, locale, texto y error concreto. Una discrepancia SHALL impedir inventar IDs, audio o idioma y SHALL conservar el texto equivalente y el juego funcional ante falta de audio.

#### Scenario: Registra un evento sin asociación
- **DADO** un evento existente sin ID canónico o un ID no asociado al evento y locale
- **CUANDO** se valida la matriz
- **ENTONCES** se registra una discrepancia con evento, ID, locale, texto y error concreto, sin inventar una asociación ni un clip

#### Scenario: Mantiene el fallback ante una discrepancia
- **DADO** una discrepancia o un recurso de audio ausente durante un evento del juego
- **CUANDO** el jugador continúa con teclado, toque o clic
- **ENTONCES** el texto equivalente, la navegación, el modo invitado y la actividad permanecen funcionales sin reintentos agresivos ni dependencia de audio

#### Scenario: Informa un fallo del insumo TSV
- **DADO** que el acceso editorial autorizado al TSV falla
- **CUANDO** se prepara la evidencia del mapeo
- **ENTONCES** se registra la URL, el ID, el locale y el error exacto, y las validaciones locales independientes continúan con fixtures sintéticos sin llamadas externas

### Requirement: El mapeo deja una extensión para logros y recompensas futuras

El contrato editorial SHALL dejar una interfaz o forma de extensión para asociar eventos futuros de logros y recompensas sin exigir su implementación en este incremento. La extensión SHALL ser optativa y no SHALL declarar completados #74 ni incrementos posteriores.

#### Scenario: Se reserva la extensión sin implementarla
- **DADO** que los eventos de logros y recompensas todavía no están implementados
- **CUANDO** termina este incremento
- **ENTONCES** existe un contrato de extensión documentado que no exige filas ni comportamiento de #74, y la matriz actual solo cubre eventos existentes

### Requirement: La validación editorial respeta la frontera del incremento

La matriz y sus validaciones SHALL limitarse a Pilopia/multiplo, seguir el orden FIFO con #70 como predecesor integrado y sustituir exclusivamente el fragmento correspondiente de #54. SHALL usar mocks, datos sintéticos y red externa bloqueada en QA, sin modificar infraestructura, despliegue, otros repositorios, mini me o la API pública.

#### Scenario: Mantiene dependencia y alcance
- **DADO** que #70 es el predecesor inmediato y que #11 permanece disabled
- **CUANDO** se prepara o verifica este Change
- **ENTONCES** se respeta el orden FIFO, no se reabre #53 ni sus predecesores, no se ejecuta el issue original completo ni incrementos posteriores, y solo se sustituye el fragmento autorizado de #54

#### Scenario: QA local permanece aislado
- **DADO** un fixture de eventos y contratos para los locales exigibles
- **CUANDO** se ejecuta la validación local
- **ENTONCES** la red externa permanece bloqueada, no se usan datos infantiles reales ni se navega a Drive, MP3, API pública o sitios públicos, y no se declara despliegue
