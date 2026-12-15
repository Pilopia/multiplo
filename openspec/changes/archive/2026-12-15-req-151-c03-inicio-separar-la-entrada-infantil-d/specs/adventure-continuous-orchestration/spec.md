# Spec Delta

## MODIFIED Requirements

### Requirement: La ruta principal ejecuta un ciclo de aventura comprensible

La acción primaria `Jugar` o `Continuar` SHALL iniciar o recuperar un ciclo compuesto por calentamiento, entrenamiento y estiramiento. El calentamiento SHALL recuperar conocimientos previos o realizar un conteo inicial; el entrenamiento SHALL cubrir descubrimiento, práctica, refuerzo y un reto contextual elegible; el estiramiento SHALL consolidar de otra forma y cerrar positivamente. La interfaz infantil SHALL ocultar catálogo obligatorio, menú de prácticas/retos, tres pantallas administrativas y contador fijo. La entrada adulta SHALL permanecer detrás de una acción explícita y no SHALL mezclarse con el recorrido infantil ni ser necesaria para comenzar.

#### Scenario: Niño invitado recorre las tres fases
- **DADO** un niño invitado que juega sin cuenta obligatoria
- **CUANDO** pulsa `Jugar`
- **ENTONCES** recorre calentamiento, entrenamiento y estiramiento con transiciones guiadas por Múltiplo, sin mostrar un catálogo como ruta principal

#### Scenario: El ciclo ofrece cierre sin impedir continuar
- **DADO** un ciclo que termina sus actividades configuradas
- **CUANDO** el niño llega al estiramiento
- **ENTONCES** recibe un cierre positivo y natural, puede continuar jugando y no queda bloqueado por el cierre

#### Scenario: La entrada infantil no exige controles adultos
- **DADO** un invitado que abre Inicio en una pantalla de 360 px
- **CUANDO** activa la acción primaria `Jugar` o `Continuar`
- **ENTONCES** entra al juego sin cuenta y sin tener que tocar la entrada adulta ni controles de cuenta, sincronización u opciones

### Requirement: La ruta infantil no expone el catálogo sustituido

La entrada normal infantil SHALL dirigir a Aventura y no SHALL mostrar un enlace directo al catálogo anterior de prácticas, retos o modos. Las entradas adultas autorizadas y sus capacidades de administración SHALL permanecer disponibles y sin cambios. La superficie adulta SHALL poder cerrarse o volver a Inicio sin incorporar sus controles al área de juego.

#### Scenario: La inspección de Inicio no muestra acceso infantil directo

- **DADO** un recorrido infantil normal sin sesión adulta
- **CUANDO** el niño inspecciona las entradas visibles desde Inicio y Aventura
- **ENTONCES** no encuentra un enlace infantil directo al catálogo anterior y puede iniciar el plan únicamente desde la ruta de Aventura

#### Scenario: El acceso adulto previsto permanece disponible

- **DADO** un adulto en su área autorizada
- **CUANDO** inspecciona sus entradas de administración
- **ENTONCES** conserva los accesos adultos previstos y el cambio de navegación infantil no elimina ni redirige sus capacidades

#### Scenario: Volver desde adultos devuelve el foco a Inicio
- **DADO** un adulto que abre Opciones para adultos desde Inicio mediante teclado o activación directa
- **CUANDO** vuelve a Inicio
- **ENTONCES** retorna al punto de partida con foco visible en la entrada adulta correspondiente y los controles adultos no aparecen mezclados con el juego
