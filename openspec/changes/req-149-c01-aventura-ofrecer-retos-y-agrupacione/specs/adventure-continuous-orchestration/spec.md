# Spec Delta

## ADDED Requirements

### Requirement: El plan integra agrupaciones obligatorias y retos opcionales

El plan determinista de Aventura SHALL representar las agrupaciones seleccionadas como actividades obligatorias en su posición planificada y los retos seleccionados como oportunidades opcionales dentro de calentamiento, actividad central o cierre según corresponda. La interfaz infantil SHALL ofrecer el recorrido desde Inicio sin un menú de modos independientes; solo la actividad marcada como reto SHALL admitir omisión.

#### Scenario: Ejecuta agrupación obligatoria y ofrece reto omitible

- **DADO** un plan determinista con una agrupación obligatoria y un reto opcional
- **CUANDO** el niño entra por Inicio y recorre Aventura
- **ENTONCES** la agrupación aparece en su momento y no permite avanzar sin resolverla, el reto aparece como oportunidad omitible y el recorrido conserva calentamiento, actividad central y cierre

#### Scenario: Omite solo el reto sin alterar el progreso

- **DADO** el reto opcional visible dentro del plan
- **CUANDO** el niño pulsa `Omitir`
- **ENTONCES** vuelve al contexto previsto sin puntaje, penalidad, pérdida de progreso, cambio de dominio, bloqueo ni requisito adicional

### Requirement: La ruta infantil no expone el catálogo sustituido

La entrada normal infantil SHALL dirigir a Aventura y no SHALL mostrar un enlace directo al catálogo anterior de prácticas, retos o modos. Las entradas adultas autorizadas y sus capacidades de administración SHALL permanecer disponibles y sin cambios.

#### Scenario: La inspección de Inicio no muestra acceso infantil directo

- **DADO** un recorrido infantil normal sin sesión adulta
- **CUANDO** el niño inspecciona las entradas visibles desde Inicio y Aventura
- **ENTONCES** no encuentra un enlace infantil directo al catálogo anterior y puede iniciar el plan únicamente desde la ruta de Aventura

#### Scenario: El acceso adulto previsto permanece disponible

- **DADO** un adulto en su área autorizada
- **CUANDO** inspecciona sus entradas de administración
- **ENTONCES** conserva los accesos adultos previstos y el cambio de navegación infantil no elimina ni redirige sus capacidades

## MODIFIED Requirements

### Requirement: Aventura presenta la tarjeta de agrupaciones dentro del entrenamiento

El plan determinista de Aventura SHALL representar la agrupación seleccionada como una actividad obligatoria dentro de la secuencia y la interfaz infantil SHALL exigir su resolución antes de avanzar. La agrupación no SHALL presentarse como práctica opcional ni SHALL poder omitirse desde Aventura; solo una actividad marcada como reto opcional admite omisión.

#### Scenario: La agrupación obligatoria bloquea el avance

- **DADO** un plan de Aventura con una agrupación seleccionada
- **CUANDO** el niño intenta continuar sin resolverla
- **ENTONCES** permanece en la agrupación y no dispone de un control para omitirla

#### Scenario: Entrada normal y omisión de la tarjeta

- **DADO** un niño invitado que inicia Aventura mediante `Jugar` o `Continuar`
- **CUANDO** el plan selecciona la actividad de agrupaciones y el niño intenta omitirla
- **ENTONCES** la tarjeta aparece dentro del entrenamiento, permanece obligatoria y el ciclo no continúa por omisión

#### Scenario: Completa y vuelve al mismo ciclo

- **DADO** un ciclo de Aventura con la tarjeta de agrupaciones seleccionada
- **CUANDO** el niño completa una de sus tres variantes
- **ENTONCES** la actividad registra su tipo/procedencia, vuelve al ciclo actual y no añade dominio, estrella ni desbloqueo evaluable

#### Scenario: La variante de sumas conserva la acción del niño

- **DADO** un ciclo que presenta `4 + □ + 4` para tres grupos de cuatro
- **CUANDO** el niño elige `3` y después `4` mediante los controles visibles
- **ENTONCES** el primer intento incorrecto se rechaza, la tarjeta conserva su variante y solo la elección `4` permite completar y volver al mismo ciclo
