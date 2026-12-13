# persistent-achievements-rewards Specification

## Purpose

Define un motor local de logros y recompensas cosméticas persistentes para Múltiplo, con otorgamiento idempotente, aislamiento por perfil y separación estricta de la evidencia educativa.

## Requirements

### Requirement: Celebra un logro sin alterar el dominio

Cuando un evento confirmado otorga un logro nuevo, el sistema SHALL exponer una celebración breve, idempotente y opcional de abrir el vestuario. La celebración SHALL conservar el progreso pedagógico, las estrellas históricas, el desbloqueo y la posibilidad de continuar.

#### Scenario: Continuación sin vestuario

- **DADO** un perfil sintético que obtiene un logro nuevo
- **CUANDO** aparece la celebración y el jugador elige continuar
- **ENTONCES** continúa el flujo educativo sin abrir el vestuario y el logro y accesorio permanecen otorgados una sola vez

#### Scenario: Relectura de la celebración

- **DADO** una celebración ya procesada para un logro
- **CUANDO** se recarga o se vuelve a mostrar el cierre
- **ENTONCES** se conserva el mismo estado y no se duplican logro, accesorio ni estrellas

### Requirement: Mantiene el catálogo inicial de logros y recompensas

El sistema SHALL exponer exactamente cinco logros configurables para este incremento. Sus condiciones iniciales SHALL ser, en orden, completar el primer ciclo, explorar tres representaciones, completar un refuerzo tras dificultad, resolver patrones en dos ciclos y completar cinco ciclos variados. Los logros SHALL asociarse, en el mismo orden, con gafas, sombrero, zapatos, capa y armadura/traje; cada logro SHALL otorgar un único accesorio identificado por ID estable.

#### Scenario: Catálogo inicial completo
- **DADO** el catálogo de recompensas del Request #72
- **CUANDO** se consulta su configuración
- **ENTONCES** aparecen los cinco logros, sus condiciones configurables y los cinco accesorios en el orden autorizado

#### Scenario: Recompensa estable por logro
- **DADO** un logro configurado y su accesorio asociado
- **CUANDO** cambia el texto o la representación editorial del catálogo
- **ENTONCES** la asociación se resuelve por IDs estables y no se pierde ni cambia la recompensa ya otorgada

### Requirement: Otorga cada logro y recompensa de forma idempotente

El motor SHALL evaluar eventos confirmados del ciclo y otorgar cada logro como máximo una vez por namespace de perfil. El mismo evento, evento repetido o relectura del cierre SHALL ser idempotente; no SHALL crear duplicados de logros, insignias, accesorios ni estrellas.

#### Scenario: Recompensa única para un logro cumplido
- **DADO** un perfil cuyo evento cumple un logro pendiente
- **CUANDO** se procesa el evento confirmado
- **ENTONCES** se registra el logro y se otorga su accesorio una sola vez

#### Scenario: Idempotencia ante el mismo evento
- **DADO** el mismo evento confirmado recibido dos veces
- **CUANDO** el motor lo procesa nuevamente
- **ENTONCES** conserva un solo logro, una sola recompensa y el mismo estado final

#### Scenario: Repetición del cierre
- **DADO** una pantalla de cierre ya procesada
- **CUANDO** se vuelve a renderizar o se recarga antes de continuar
- **ENTONCES** no se vuelve a otorgar la recompensa ni se incrementan contadores cosméticos

### Requirement: Persiste recompensas y estrellas aisladas por perfil

El estado SHALL persistir localmente por namespace de perfil y SHALL sobrevivir a recarga y cambio de perfil. Un perfil SHALL leer únicamente sus propios logros, insignias, accesorios y estrellas. Las estrellas históricas SHALL conservar su procedencia y permanecer separadas cuando cambie la representación; las estrellas cosméticas SHALL ser independientes de dominio, evidencia, niveles y desbloqueos educativos.

#### Scenario: Persistencia después de recargar
- **DADO** un perfil con un logro y estrellas cosméticas registradas
- **CUANDO** se recarga la aplicación sin borrar el almacenamiento local
- **ENTONCES** el perfil conserva exactamente sus logros, accesorios y estrellas sin reinterpretar la evidencia histórica

#### Scenario: Aislamiento al cambiar de perfil
- **DADO** dos perfiles sintéticos con recompensas distintas
- **CUANDO** se cambia del primer perfil al segundo y se consultan los logros
- **ENTONCES** cada perfil muestra únicamente sus propios estados y ningún logro se copia o mezcla

#### Scenario: Cambio de representación
- **DADO** estrellas históricas obtenidas con una representación anterior
- **CUANDO** el contenido adopta una representación nueva
- **ENTONCES** las estrellas históricas permanecen identificables y separadas, sin convertirse en dominio ni duplicarse como nuevas estrellas cosméticas

### Requirement: Mantiene acceso educativo sin presión

La ausencia de logros, insignias o accesorios SHALL no bloquear ni degradar el contenido educativo. El niño SHALL poder jugar como invitado y continuar ciclos, niveles y actividades sin comprar, equipar o desbloquear una recompensa cosmética.

#### Scenario: Niño sin logros
- **DADO** un niño con un perfil sin logros
- **CUANDO** juega una actividad disponible
- **ENTONCES** accede al contenido completo sin presión, castigo ni requisito cosmético

#### Scenario: Recompensa opcional
- **DADO** un accesorio ya desbloqueado
- **CUANDO** el niño continúa jugando sin abrir vestuario ni equiparlo
- **ENTONCES** el progreso educativo y la navegación continúan sin interrupción ni penalización

### Requirement: Conserva los límites del producto y del estado

El motor SHALL conservar el juego gratuito para invitados, el namespace por perfil, los desbloqueos no regresivos y las reglas documentadas que no sean sustituidas por este delta. No SHALL introducir moneda, compra, velocidad, ranking, rachas, expiración, publicidad, bloqueo educativo, vestuario visual ni audio obligatorio. El motor SHALL funcionar sin backend propio, sin IA en runtime y sin llamadas de red para QA.

#### Scenario: Límites de recompensa
- **DADO** un perfil que juega y repite eventos
- **CUANDO** se evalúan sus recompensas
- **ENTONCES** solo se registran estrellas, insignias, logros y accesorios autorizados, sin moneda, compra, velocidad, ranking, racha, expiración ni castigo

#### Scenario: Operación local
- **DADO** la aplicación ejecutándose con red externa bloqueada y datos sintéticos
- **CUANDO** se completa un evento que puede otorgar un logro
- **ENTONCES** el juego y la recompensa funcionan localmente sin API, backend, IA en runtime ni despliegue

### Requirement: Tolera fallos de almacenamiento sin falsear persistencia

Si el almacenamiento local está ausente, corrupto, bloqueado o excede cuota, el sistema SHALL permitir continuar jugando en memoria y SHALL informar honestamente que la persistencia no está garantizada. No SHALL enviar recompensas a servicios remotos ni declarar que sobrevivirán a una recarga cuando no pudieron guardarse.

#### Scenario: Almacenamiento no disponible
- **DADO** que el almacenamiento del namespace falla al guardar una recompensa
- **CUANDO** el niño continúa jugando
- **ENTONCES** el ciclo no se bloquea, el estado puede mantenerse en memoria y el aviso no promete persistencia inexistente

#### Scenario: Estado corrupto
- **DADO** un registro de recompensas con JSON inválido o versión desconocida
- **CUANDO** se carga el perfil
- **ENTONCES** el motor no mezcla perfiles ni inventa logros, conserva el juego disponible y registra el estado como no recuperable localmente

### Requirement: Entrega evidencia local y contratos editoriales completos

Las pruebas del motor SHALL usar mocks, perfiles sintéticos, semillas y red externa bloqueada. Cualquier texto nuevo visible o ayuda de accesibilidad introducido por este Change SHALL entregarse en `es-419`, `pt-BR` y `en-US`; la falta de audio no SHALL impedir el texto equivalente y este delta no SHALL producir ni inventar MP3, TTS o STT.

#### Scenario: Verificación reproducible
- **DADO** un fixture sintético con dos perfiles y eventos repetidos
- **CUANDO** se ejecutan las pruebas locales del Change
- **ENTONCES** se verifica persistencia, aislamiento e idempotencia con comandos y resultados reproducibles, sin navegar sitios públicos ni usar datos infantiles reales

#### Scenario: Fallback textual de recompensa
- **DADO** que el audio está silenciado, falta o falla
- **CUANDO** se anuncia un logro o recompensa
- **ENTONCES** el texto equivalente y la interacción siguen disponibles sin exigir audio ni crear material sonoro nuevo

### Requirement: La QA verifica recompensas locales idempotentes y separadas
La QA SHALL comprobar que recargar o recuperar un perfil invitado conserva sus recompensas y preferencias sin duplicarlas, y que la evidencia pedagógica permanece separada de la cosmética.

#### Scenario: Persistir progreso, preferencias y recompensas del invitado
- **DADO** un perfil invitado sintético con progreso local, preferencias y recompensas
- **CUANDO** se recarga o se recupera tras una interrupción
- **ENTONCES** conserva progreso, preferencias y recompensas, no duplica recompensas y mantiene separadas evidencia pedagógica y cosmética
