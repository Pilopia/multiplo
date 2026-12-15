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

### Requirement: La QA prueba el contrato negativo y positivo de actividades obligatorias

La QA del Change SHALL verificar desde la entrada normal de Aventura, con navegador local y red externa bloqueada, que cada fase conectada impide avanzar sin resolución válida, conserva índice y evidencia tras error, permite un único avance tras acierto, deja omitir solo retos opcionales y ofrece salida segura para plantillas obligatorias desconocidas. La evidencia SHALL incluir la prueba negativa que falla contra el comportamiento previo y la prueba positiva posterior al cambio, junto con comandos, SHA, resultados y revisión independiente.

#### Scenario: La regresión negativa cubre las tres fases

- **DADO** una actividad obligatoria sintética en `warming`, `training` y `closing`
- **CUANDO** el executor del navegador intenta avanzar sin responder o después de una respuesta incorrecta
- **ENTONCES** observa que índice, fase y evidencia permanecen sin cambios y que no se registra un éxito ficticio

#### Scenario: La prueba positiva comprueba avance único

- **DADO** una actividad obligatoria conectada con una respuesta válida disponible
- **CUANDO** el niño selecciona la respuesta correcta y pulsa `Continuar` repetidamente
- **ENTONCES** el recorrido avanza exactamente una vez, limpia el feedback anterior y conserva una sola evidencia de la actividad

#### Scenario: La QA separa omisión opcional y salida segura

- **DADO** un reto opcional y una plantilla obligatoria desconocida dentro de recorridos sintéticos
- **CUANDO** el niño omite el reto y elige salir de la plantilla desconocida
- **ENTONCES** el reto se omite sin penalización, la salida desconocida no registra aprendizaje ni éxito y el recorrido permanece utilizable

#### Scenario: La evidencia del navegador no usa atajos internos

- **DADO** un servidor local del worktree y la entrada infantil normal
- **CUANDO** el executor configurado ejecuta el E2E del Change
- **ENTONCES** las acciones de respuesta, error, acierto, omisión y salida se realizan mediante controles visibles, sin sustituirlas por llamadas directas a funciones, y se guardan capturas o clip del recorrido

### Requirement: La QA demuestra integración, omisión y límite de navegación desde Inicio

La QA del Change SHALL ejecutar desde la entrada infantil normal, con Chromium contra el servidor local del worktree, datos sintéticos y red externa bloqueada, un plan con agrupación obligatoria y reto opcional. SHALL incluir una prueba negativa que reproduzca el avance inválido previo y una prueba positiva posterior que observe la resolución de la agrupación, la omisión del reto y la ausencia de acceso infantil directo al catálogo, además de verificar que el área adulta prevista permanece accesible.

#### Scenario: La prueba negativa conserva la agrupación obligatoria

- **DADO** un plan sintético con agrupación obligatoria y reto opcional
- **CUANDO** el executor navega desde Inicio, deja la agrupación sin resolver o la responde incorrectamente e intenta continuar
- **ENTONCES** observa que fase, índice y evidencia permanecen sin cambios, no se registra éxito ficticio y la prueba falla contra el comportamiento anterior que permitía saltar la actividad

#### Scenario: La prueba positiva recorre el contrato completo

- **DADO** el mismo plan con controles visibles y respuestas sintéticas válidas
- **CUANDO** el niño resuelve la agrupación, omite el reto y continúa hasta el cierre
- **ENTONCES** el navegador observa el avance único, la omisión sin penalidad, la continuidad del plan y la ausencia de un enlace infantil al catálogo, y conserva el acceso adulto previsto

### Requirement: La evidencia E2E es reproducible y no usa atajos internos

La ejecución SHALL realizar respuestas, errores, aciertos, omisión, navegación y comprobaciones de ausencia mediante controles visibles del navegador, sin llamadas directas a funciones internas. SHALL registrar comando, resultado, SHA del candidato cuando exista, semillas, solicitudes externas bloqueadas y capturas o clip del recorrido; el soporte de staging SHALL aceptar `MULTIPLO_STAGING_URL` para CI sin ejecutar staging pre-PR1.

#### Scenario: La captura prueba el recorrido real

- **DADO** un servidor local del worktree con red externa bloqueada
- **CUANDO** el executor realiza el recorrido infantil desde Inicio
- **ENTONCES** guarda evidencia observable de Inicio, agrupación, reto omitido y cierre, y confirma que no hubo solicitudes a GitHub Pages ni a `https://api.pilopia.com`

### Requirement: La QA de C02 prueba la secuencia visible y su evidencia negativa y positiva

La QA SHALL recorrer desde la entrada normal de Aventura, mediante controles visibles del navegador, un ejercicio obligatorio con dos errores, uso voluntario de pista, fallo posterior y oferta de alternativa más fácil. SHALL incluir una prueba negativa que reproduzca el avance o la ausencia de ayuda del comportamiento previo y una prueba positiva que observe la secuencia nueva, la conservación de objetivo y recompensa, la ausencia de castigo y la clasificación asistida. El navegador SHALL ejecutarse localmente con Chromium/Puppeteer, datos sintéticos y red externa bloqueada; las capturas o clip SHALL corresponder al recorrido real.

#### Scenario: La regresión negativa falla contra el comportamiento previo
- **DADO** un ejercicio obligatorio configurado como en la línea base
- **CUANDO** la prueba intenta superar dos errores sin la oferta de pista o avanza sin resolver la ayuda requerida
- **ENTONCES** la prueba identifica el comportamiento inválido previo y queda registrada como regresión negativa, sin usar llamadas directas a funciones internas para simular al niño

#### Scenario: La prueba positiva observa pista y alternativa
- **DADO** un servidor local, un perfil sintético y un ejercicio obligatorio accesible desde `Jugar`
- **CUANDO** el executor realiza dos errores, pulsa el control visible de pista, vuelve a fallar y pulsa el control visible de alternativa
- **ENTONCES** observa una pista no reveladora, conserva el objetivo y la recompensa, ofrece una representación más fácil sin castigo y registra el resultado asistido separado de dominio autónomo

#### Scenario: La evidencia respeta el límite pre-PR1
- **DADO** una ejecución local previa a PR1 y otra ejecución posterior parametrizada
- **CUANDO** se lanza el E2E sin `MULTIPLO_STAGING_URL` o con esa variable definida
- **ENTONCES** la primera usa solo el servidor local sin solicitudes a sitios públicos, Pages o API real, y la segunda acepta la URL parametrizada para CI sin exigir ni ejecutar staging LAN antes de PR1
