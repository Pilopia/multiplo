# angular-pilot-round-experience Specification

## Purpose

Define la experiencia Angular local de Múltiplo como un marco común y una escena piloto verificable, conservando la interacción de Manzana y dejando una frontera clara para futuras escenas sin duplicar reglas compartidas.

## Requirements

### Requirement: La partida usa un único motor de ronda común

La experiencia SHALL coordinar consigna, interacción o conteo, pregunta, evaluación, feedback y avance mediante un único motor; la evaluación SHALL permanecer separada de la presentación.

#### Scenario: Avance común entre fases
- **GIVEN** la escena cambia de consigna a interacción, explicación, pregunta o feedback
- **WHEN** el jugador completa la acción requerida
- **THEN** el mismo motor conserva el estado de ronda, decide si puede avanzar y presenta la siguiente fase sin que la escena cree reglas de avance propias

#### Scenario: Operaciones matemáticas fuera del alcance
- **GIVEN** el piloto está disponible localmente
- **WHEN** se consultan sus actividades
- **THEN** solo se ofrecen los momentos de Manzana especificados para 1 × 4 y no se implementan división, álgebra ni logaritmos

### Requirement: Cada operación aporta solo contenido y señales específicas

Una operación SHALL aportar datos, arte, instrucciones y su interacción o evaluación específica; SHALL emitir señales al motor y no SHALL recrear el marco, botones, avance ni audio compartido.

#### Scenario: Adaptador de escena aislado
- **GIVEN** el motor recibe una operación de Manzana
- **WHEN** la operación aporta su contenido
- **THEN** el motor puede renderizarlo en el marco común y recibir sus señales sin duplicar navegación, controles comunes o reproducción compartida

### Requirement: El marco azul permanece estable y contiene las acciones compartidas

El marco azul SHALL conservar el mismo ancho y alto exterior relativo dentro del mismo viewport entre fases, sin altura rígida en píxeles, y SHALL mostrar encabezado y firma «Pilopia» durante la partida.

#### Scenario: Estabilidad entre fases
- **GIVEN** se muestran consigna, interacción, conteo, pregunta y feedback en el mismo viewport
- **WHEN** el jugador avanza entre esas fases
- **THEN** el marco exterior no cambia, la escena ocupa el centro y la firma «Pilopia» permanece visible sin exigir el footer completo

#### Scenario: Acciones con jerarquía fija
- **GIVEN** la partida está dentro del marco común
- **WHEN** se muestra una fase con acciones
- **THEN** «Volver después» aparece arriba a la izquierda como enlace secundario con foco visible y área táctil suficiente, nunca debajo de respuestas, y «Continuar» ocupa una fila inferior propia y centrada

#### Scenario: Continuar oculto no altera el layout
- **GIVEN** la fase todavía no permite continuar
- **WHEN** «Continuar» está oculto
- **THEN** conserva su hueco sin ser enfocable ni accionable, y la aparición posterior no desplaza la escena ni las respuestas

### Requirement: El desplazamiento respeta el modo declarado por la escena

Cada escena SHALL declarar `scrollMode` como `none` o `content`; `none` SHALL ocultar el desplazamiento innecesario y `content` SHALL limitarlo a la región central, con respaldo accesible cuando el contenido no cabe.

#### Scenario: Contenido que cabe
- **GIVEN** una fase declara `scrollMode: 'none'` y cabe en la pantalla
- **WHEN** se presenta la fase
- **THEN** no aparece scroll en el marco ni en regiones que no lo necesitan

#### Scenario: Contenido desplazable
- **GIVEN** una fase declara `scrollMode: 'content'` y tiene contenido fuera de vista
- **WHEN** se presenta en un viewport corto o con texto ampliado
- **THEN** solo la región central se desplaza, aparece una señal discreta de contenido adicional y el contenido no se recorta

#### Scenario: Respaldo accesible sin romper arrastre
- **GIVEN** el contenido no cabe por pantalla corta, zoom o texto ampliado
- **WHEN** el jugador usa teclado, toque o arrastre
- **THEN** puede alcanzar todo el contenido mediante desplazamiento accesible y el desplazamiento no intercepta ni inutiliza el arrastre de piezas

### Requirement: El piloto migra únicamente la escena completa 1 × 4 de Manzana

La entrega SHALL incluir solo la escena completa 1 × 4 del cerdo, con sus fases de consigna, repetición, interacción, corrección, sonido, explicación, conteo, pregunta, error, acierto y continuación; no SHALL portar 4 × 1 ni otra escena.

#### Scenario: Recorrido del cerdo
- **GIVEN** el jugador abre el acceso directo al piloto
- **WHEN** completa la escena 1 × 4
- **THEN** puede escuchar o leer la consigna, repetirla, colocar y corregir piezas, oír el sonido de la escena, ver la explicación y el conteo sincronizado, fallar y corregir la pregunta, acertar y pulsar «Continuar»

#### Scenario: Frontera de la primera entrega
- **GIVEN** el piloto termina su escena 1 × 4
- **WHEN** el jugador busca otra actividad
- **THEN** no se ofrece 4 × 1 ni otra escena, y el trabajo de las demás escenas queda reservado al issue posterior #289

### Requirement: La secuencia visual no depende del audio

El audio SHALL ser opcional; si está apagado, falta o falla un clip, la secuencia visual y textual SHALL terminar y el motor SHALL seguir permitiendo jugar.

#### Scenario: Audio disponible o apagado
- **GIVEN** se presenta una consigna o conteo
- **WHEN** el audio está disponible y activo, o está apagado
- **THEN** la información equivalente permanece visible, el clip se reproduce solo en el primer caso y «Continuar» aparece únicamente cuando la fase visual alcanza su punto correcto

#### Scenario: Clip fallido
- **GIVEN** la reproducción de un clip falla o es rechazada por el navegador
- **WHEN** se detecta el fallo
- **THEN** se conserva el texto y el arte, se detiene el bloqueo de la fase y el jugador puede continuar por la ruta visual

### Requirement: Una respuesta incorrecta permite corregir sin saltar de ronda

Una respuesta incorrecta SHALL conservar la fase y las piezas editables; el acierto SHALL mostrar feedback y habilitar «Continuar» en el marco común.

#### Scenario: Corregir una pregunta
- **GIVEN** se presenta la pregunta del piloto
- **WHEN** el jugador elige una respuesta incorrecta
- **THEN** ve feedback de error, permanece en la misma ronda y puede elegir otra respuesta sin perder la escena

#### Scenario: Continuar después del acierto
- **GIVEN** el jugador responde correctamente
- **WHEN** el motor procesa el acierto
- **THEN** aparece «Continuar» centrado en su fila reservada, con el mismo marco azul y el arte de Manzana, y no aparece antes del acierto

#### Scenario: Corregir piezas colocadas
- **GIVEN** el jugador coloca una cantidad incorrecta de piezas
- **WHEN** pulsa el control de comprobación
- **THEN** puede retirar o añadir piezas, la comprobación sigue disponible y «Volver después» y «Continuar» conservan sus posiciones comunes

### Requirement: El conteo de 1 × 4 sincroniza grupos y evita avances residuales

El conteo SHALL resaltar una pieza por número para 1 × 4 y el grupo correspondiente en operaciones futuras declaradas; un toque residual no SHALL iniciar el ejercicio siguiente.

#### Scenario: Conteo del cerdo
- **GIVEN** comienza el conteo de 1 × 4
- **WHEN** avanza cada número
- **THEN** se resalta una pieza por número sincronizada con la voz o su fallback visual y solo el motor decide el momento de continuar

#### Scenario: Protección contra toque residual
- **GIVEN** termina el conteo y aparece una acción posterior
- **WHEN** queda un toque o evento de puntero del gesto anterior
- **THEN** no se responde ni se avanza al ejercicio siguiente por ese evento residual

### Requirement: El acceso local expone únicamente el piloto y usa datos sintéticos

El checkout local SHALL documentar instalación, arranque, URL, acceso directo al piloto, locuciones/efectos, SHA de referencia, resultados automatizados y recorrido breve; no SHALL requerir credenciales reales ni ofrecer destinos sin implementar.

#### Scenario: Arranque reproducible
- **GIVEN** existe un checkout de la rama candidata
- **WHEN** una persona sigue el README
- **THEN** puede instalar y arrancar localmente, abrir la URL indicada y entrar directamente a la única escena del piloto usando datos sintéticos

#### Scenario: Sin destinos falsos
- **GIVEN** el piloto está listo para prueba local
- **WHEN** se muestra su entrada inicial
- **THEN** solo existe el acceso a la escena implementada y no se presentan enlaces a mundos, escenas o credenciales de producción inexistentes

### Requirement: La verificación local cubre idiomas, viewport, audio y scroll

La entrega SHALL tener verificaciones reproducibles del piloto en ES, EN y PT, móvil estrecho y escritorio, audio activo y apagado, texto ampliado y ambos modos de scroll, con evidencia de estabilidad del marco y acciones.

#### Scenario: Matriz de fases del piloto
- **GIVEN** el ejecutor de navegador inicia el piloto con datos sintéticos
- **WHEN** recorre cada fase en las combinaciones autorizadas
- **THEN** verifica que el marco y las acciones no cambian de posición, «Volver después» no se mezcla con respuestas y ambos modos de scroll funcionan

#### Scenario: Entrega local pausada
- **GIVEN** las verificaciones del piloto local terminan
- **WHEN** se prepara el informe de entrega
- **THEN** incluye comandos, resultados, SHA y recorrido breve, y declara que se espera el visto bueno local de Silverio antes de portar escenas, pedir Staging LAN o integrar el PR
