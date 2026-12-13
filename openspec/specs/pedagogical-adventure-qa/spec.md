# pedagogical-adventure-qa Specification

## Purpose

Define una validación pedagógica local y reproducible de la aventura continua, capaz de comparar perfiles y ciclos mediante trazas observables sin convertir sus resultados en certificación de aprendizaje.

## Requirements

### Requirement: La QA usa perfiles sintéticos y respeta su dependencia FIFO

La QA SHALL ejecutarse únicamente con los perfiles sintéticos `principiante`, `dificultad repetida`, `autónomo` y `regreso`, semillas reproducibles y red externa bloqueada. SHALL requerir evidencia de que el PR del issue 79 está integrado antes de ejecutarse; SHALL sustituir solo el fragmento autorizado del issue 56, sin ejecutar el issue 56 completo, reabrir el issue 53 o introducir incrementos posteriores.

#### Scenario: Se bloquea la QA antes de integrar el predecesor

- **DADO** que el PR del issue 79 no está integrado
- **CUANDO** se intenta iniciar la QA pedagógica del issue 80
- **ENTONCES** la ejecución se detiene con un bloqueo concreto y no presenta resultados como evidencia del issue 80

#### Scenario: La QA autorizada usa datos locales

- **DADO** que el PR del issue 79 está integrado y existen los cuatro perfiles sintéticos
- **CUANDO** se ejecuta la QA con semillas reproducibles
- **ENTONCES** usa mocks locales, bloquea la red externa y registra que no empleó datos infantiles reales ni llamadas a la API pública

### Requirement: La QA observa fases, adaptación y rutas comparables

La QA SHALL recorrer tres ciclos por perfil, comprobar calentamiento, entrenamiento y estiramiento, y observar adaptación, repaso y variedad real de familias y mecánicas. Para dos perfiles con el mismo objetivo SHALL comparar rutas distintas cuando existan alternativas válidas, sin mezclar sus historiales ni convertir la diferencia en una afirmación de eficacia educativa.

#### Scenario: Cuatro perfiles recorren la aventura

- **DADO** cuatro perfiles sintéticos con estados de principiante, dificultad repetida, autonomía y regreso
- **CUANDO** recorren tres ciclos locales
- **ENTONCES** las evidencias muestran las fases de la aventura y una adaptación observable acorde con el historial sintético de cada perfil

#### Scenario: Dos perfiles con igual objetivo reciben rutas trazables

- **DADO** dos perfiles aislados con el mismo objetivo y evidencias distintas
- **CUANDO** se comparan sus tres ciclos
- **ENTONCES** las trazas muestran rutas, apoyos, familias o mecánicas diferentes cuando hay alternativas habilitadas, sin atribuir el resultado a certificación de aprendizaje

### Requirement: Las trazas permiten reproducir variedad, repaso y decisiones

Cada selección observada SHALL registrar como mínimo la semilla, el ciclo, el perfil sintético, la fase, el objetivo, la razón de selección, la mecánica, la dificultad y si corresponde a repaso. La evidencia SHALL permitir demostrar variedad real entre ciclos y perfiles, y repetir la misma ejecución con la misma entrada para obtener las mismas decisiones.

#### Scenario: Una ejecución determinista reproduce su traza

- **DADO** un perfil sintético, una semilla, un objetivo y su evidencia local
- **CUANDO** se ejecuta dos veces el mismo ciclo
- **ENTONCES** las decisiones y los campos de traza son iguales, y la traza identifica fase, objetivo, razón, mecánica y dificultad

#### Scenario: La comparación evidencia repaso y variedad

- **DADO** un perfil con una dificultad antigua y tres ciclos con alternativas habilitadas
- **CUANDO** se comparan sus trazas
- **ENTONCES** aparece una oportunidad de repaso y se observan familias o mecánicas variadas sin repetir innecesariamente la misma ruta o instancia

### Requirement: Omitir un reto contextual no bloquea el recorrido

La QA SHALL comprobar al menos un reto contextual omitible dentro del entrenamiento. Omitirlo SHALL conservar el objetivo y el contexto de aprendizaje, continuar el ciclo y no producir penalización, pérdida de acceso, bloqueo ni cambio artificial de dominio.

#### Scenario: El perfil omite un reto contextual

- **DADO** un reto contextual presentado como oportunidad omitible
- **CUANDO** el perfil elige omitirlo
- **ENTONCES** la aventura continúa hacia el contexto previsto sin castigo, bloqueo, menú obligatorio ni pérdida de evidencia previa

### Requirement: La entrega informa límites, audio y evidencia real

La QA SHALL entregar comandos, resultados, semillas, trazas y bloqueos concretos, y SHALL distinguir lo realizado de lo pendiente. No SHALL presentarse como certificación de aprendizaje ni como QA lingüística integral o importación editorial. SHALL reutilizar recursos locales de audio y texto; no SHALL recontar el inventario aprobado de 1.923 MP3, acceder al TSV o Drive durante pruebas, producir/sintetizar/transcribir audio, sustituir idiomas ni impedir el juego cuando falte un clip.

#### Scenario: La evidencia no sobredeclara el resultado

- **DADO** una ejecución con pruebas aprobadas y posibles casos pendientes
- **CUANDO** se entrega el resultado del issue 80
- **ENTONCES** se aportan resultados reproducibles y bloqueos concretos, se limita la corrección a defectos de QA pedagógica y no se declara completado trabajo no realizado ni certificación de aprendizaje

#### Scenario: El audio ausente conserva el flujo

- **DADO** un recurso de audio local ausente o fallido durante un recorrido
- **CUANDO** el perfil continúa la actividad
- **ENTONCES** permanece visible el texto equivalente y el juego continúa, sin consulta pública, reintento agresivo, auditoría del lote ni sustitución de locale

### Requirement: La entrega de QA es reproducible y respeta sus límites
La QA del Request #81 SHALL requerir la integración del predecesor #80, usar mocks, perfiles y datos sintéticos con red externa bloqueada, reutilizar recursos locales y entregar comandos, semillas, resultados reales y bloqueos. No SHALL obtener TSV o MP3 durante las pruebas ni declarar completado lo no realizado.

#### Scenario: Entregar evidencia reproducible del alcance
- **DADO** que el QA del Request #81 está preparado y el PR del #80 está integrado
- **CUANDO** se ejecutan las comprobaciones locales y se prepara la entrega
- **ENTONCES** el PR conserva trazabilidad al issue, incluye pruebas y resultados reproducibles, registra bloqueos concretos y distingue lo realizado de lo pendiente

#### Scenario: Mantener recursos editoriales fuera de las pruebas
- **DADO** que la red externa está bloqueada durante las pruebas
- **CUANDO** el QA usa audio o texto editorial
- **ENTONCES** utiliza recursos locales, no obtiene TSV ni MP3, conserva el texto equivalente si falta audio y no crea archivos ficticios ni sustituye idiomas
