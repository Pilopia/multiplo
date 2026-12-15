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
