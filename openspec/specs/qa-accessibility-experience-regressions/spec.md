# qa-accessibility-experience-regressions Specification

## Purpose

Define la aceptación local y reproducible del recorrido integrado de Múltiplo para comprobar accesibilidad, continuidad, audio degradado y regresiones sin convertir la QA en auditoría editorial, observación infantil o validación contra producción.

## Requirements

### Requirement: La QA consolida el recorrido autorizado y sus dependencias

La QA de #82 SHALL ejecutarse solo después de verificar que el PR de #81 está integrado. SHALL recorrer el flujo de inicio, actividad, transición y vestuario con un adulto y datos sintéticos, consolidar la evidencia de #80 y #81, mantener el juego invitado y no repetir las matrices lingüísticas de #83–85 ni ejecutar el issue original completo. La observación infantil posterior SHALL requerir consentimiento y no SHALL ser un gate técnico.

#### Scenario: Dependencia integrada y alcance único

- **DADO** que #81 está integrado y existen fixtures locales de #80 y #81
- **CUANDO** se inicia la QA de #82
- **ENTONCES** se ejecuta únicamente el recorrido autorizado de #82, se conserva la trazabilidad a los dos QA previos y no se ejecutan #83–85 ni incrementos futuros

#### Scenario: Dependencia ausente bloquea la evidencia

- **DADO** que #81 no está integrado
- **CUANDO** se intenta consolidar la aceptación
- **ENTONCES** se registra el bloqueo concreto y no se presenta la QA como resultado válido de #82

### Requirement: La QA verifica responsive y controles accesibles

La QA SHALL comprobar el recorrido en viewport de 360 px, tablet y escritorio, con teclado y toque. En cada superficie SHALL verificar ausencia de overflow horizontal, controles visibles y accionables, foco de teclado observable, orden de navegación utilizable y alternativa equivalente sin arrastre ni precisión fina. Ninguna acción esencial SHALL depender solo de color, movimiento o audio.

#### Scenario: Recorrido responsive sin desbordamiento

- **DADO** un adulto que recorre inicio, actividad, transición y vestuario en 360 px, tablet y escritorio
- **CUANDO** cambia de fase y orientación de entrada entre teclado y toque
- **ENTONCES** no aparece overflow horizontal, ningún control esencial queda cortado u oculto y el flujo continúa en cada superficie

#### Scenario: Controles operables por teclado y toque

- **DADO** un recorrido con foco de teclado y controles táctiles
- **CUANDO** el adulto navega, responde, repite o continúa
- **ENTONCES** cada acción tiene foco visible y área táctil utilizable, y teclado y toque producen el mismo resultado funcional

### Requirement: Audio alterado conserva texto y continuidad

La QA SHALL probar mute, repetición explícita, recurso ausente, recurso inválido y rechazo de reproducción. Ante cualquier fallo SHALL permanecer visible el texto equivalente, continuar la navegación y conservar disponible el juego invitado; no SHALL haber reintentos automáticos agresivos ni sustitución de locale. Un fallo concreto SHALL registrar URL cuando exista, `audio_id`, locale y error. Si faltan clips reales, la entrega SHALL marcar la experiencia audible como no certificada.

#### Scenario: Mute, repetición y fallo no bloquean

- **DADO** un clip silenciado, ausente o fallido durante una actividad o transición
- **CUANDO** el adulto usa texto, Continuar o Repetir mediante un gesto explícito
- **ENTONCES** el flujo funciona sin solapamiento ni reintento agresivo, el texto equivalente permanece visible y el juego invitado continúa disponible

#### Scenario: Pendiente de audio impide certificar lo audible

- **DADO** que falta un clip real requerido por el recorrido
- **CUANDO** se consolida la aceptación de #82
- **ENTONCES** se registra el pendiente con su diagnóstico y no se certifica la experiencia audible completa

### Requirement: La regresión cubre continuidad, perfiles y vestuario sin alterar invariantes

La QA SHALL conservar cobertura equivalente para inicio, actividad, transición, cierre, continuidad tras recarga o interrupción, cambio de perfil, invitado, aislamiento de datos, recompensas y vestuario. SHALL comprobar que los resultados educativos y cosméticos no se duplican, que el audio fallido no bloquea y que las invariantes de tablas 1–10, semántica `a×b`, desbloqueos no regresivos y ausencia de tabla 11 permanecen intactas.

#### Scenario: Recuperación y vestuario no duplican resultados

- **DADO** un perfil sintético con progreso, evidencia y recompensa local antes de una interrupción
- **CUANDO** se recupera el recorrido y se entra o se omite vestuario
- **ENTONCES** se conserva el estado confirmado, no se duplican resultados ni recompensas y el flujo educativo sigue disponible

#### Scenario: Invitado y perfiles permanecen aislados

- **DADO** un invitado y dos perfiles sintéticos con estados distintos
- **CUANDO** se cambia de contexto durante el recorrido
- **ENTONCES** cada contexto conserva únicamente su propio progreso, historial, preferencias y recompensas, y el invitado continúa sin cuenta obligatoria

### Requirement: La evidencia reemplaza rondas fijas obsoletas sin perder cobertura

La QA SHALL identificar pruebas obsoletas que asuman rondas fijas y reemplazarlas por cobertura equivalente del flujo vigente, sin afirmar que una suite histórica inexistente fue ejecutada. Los comandos reales ejecutados SHALL registrar resultado, código de salida, entorno, fixtures y bloqueos. La evidencia SHALL consolidar AI-01–05 de #80 y #81 sin recontar ni reauditar el inventario aprobado de audio.

#### Scenario: Suite histórica equivalente y reproducible

- **DADO** una prueba histórica de ronda fija y su comportamiento vigente equivalente
- **CUANDO** se ejecutan las suites locales del Change
- **ENTONCES** la evidencia identifica la sustitución, verifica la cobertura equivalente y registra el resultado real del comando sin declarar pruebas no ejecutadas

#### Scenario: Evidencia local sin red ni inventario nuevo

- **DADO** red externa bloqueada, mocks locales y datos sintéticos
- **CUANDO** se genera la evidencia de #82
- **ENTONCES** no se realizan llamadas a producción, API pública, Drive o TSV, no se cuentan de nuevo los 1.923 MP3 y se conserva el juego invitado

### Requirement: La entrega respeta el contrato transversal de repositorio y localización

La QA SHALL limitarse a Pilopia/multiplo y su PWA autónoma. SHALL conservar la URL externa `https://pilopia.com/multiplo/` como acceso resuelto externamente, la API común `https://api.pilopia.com`, la marca Múltiplo y el identificador técnico legado Fola, sin modificar infraestructura, DNS, Cloudflare, Pages, workflows, base path, API, otros repositorios, mini me ni despliegue. Cualquier texto, ayuda o clave de accesibilidad nueva SHALL entregarse simultáneamente en `es-419`, `pt-BR` y `en-US`.

#### Scenario: No se modifica infraestructura ni se despliega

- **DADO** un QA local del repositorio autónomo
- **CUANDO** se ejecutan y documentan las comprobaciones
- **ENTONCES** no se cambia infraestructura o publicación, no se navega a destinos públicos y no se despliega ni se presupone una carpeta física para la URL externa

#### Scenario: Texto equivalente y locales completos

- **DADO** una nueva ayuda o mensaje de accesibilidad necesario para una prueba
- **CUANDO** se incorpora al candidato
- **ENTONCES** existe en `es-419`, `pt-BR` y `en-US`, y el texto sigue disponible aunque falte o esté silenciado el audio

### Requirement: La QA trilingüe es-419 emite evidencia local completa sin reimportación

La QA del issue #83 SHALL ejecutarse después de integrar el PR de #82 y SHALL sustituir exclusivamente el fragmento correspondiente de #61, sin ejecutar el issue original completo, reabrir #53 ni sus predecesores, ni anticipar incrementos posteriores. SHALL recorrer vistas, eventos, fases, familias, perfiles, gestos y estados offline, mute y autoplay con la matriz real, el manifiesto y los recursos locales ya importados. SHALL validar claves, parámetros, matemática, lenguaje infantil, `lang`, accesibilidad, responsive y audio `ID`/locale/error/fallback para `es-419`, `pt-BR` y `en-US` cuando el contrato trilingüe aplique; hash, bytes, formato y decodificación quedan delegados a los incrementos #75–78. SHALL usar mocks, datos sintéticos y red externa bloqueada; no SHALL recontar, producir, sintetizar, transcribir, descargar ni reimportar el inventario aprobado de 1.923 MP3, y solo SHALL comprobar transporte o integridad de MP3 en los incrementos #75–78. Todo error concreto SHALL conservar URL cuando exista, `audio_id`, locale y error. La entrega SHALL emitir un dictamen español APTO o NO APTO basado en evidencia real, sin certificar lo no ejecutado.

#### Scenario: Se respeta la dependencia y la secuencia FIFO

- **DADO** que el PR de #82 está integrado y el fragmento de #61 es el único alcance autorizado
- **CUANDO** se prepara la ejecución de #83
- **ENTONCES** se ejecuta únicamente la QA de #83, no se reabren #53 ni sus predecesores, las referencias históricas a #54, #55, #60, #56 y #61 no se convierten en gates adicionales, y no se declaran incrementos posteriores completados

#### Scenario: El recorrido es-419 no mezcla contratos

- **DADO** un recorrido local por las vistas, eventos, fases, familias, perfiles y gestos de Múltiplo
- **CUANDO** se valida en `es-419`, `pt-BR` y `en-US` según el inventario aplicable
- **ENTONCES** cada clave y parámetro resuelve el locale activo, `lang` es coherente, la matemática y el lenguaje infantil son válidos, no aparecen claves ausentes ni cadenas mezcladas, y la accesibilidad funciona a 360 px, tablet y escritorio mediante teclado y toque

#### Scenario: El lector y la alternativa accesible cubren la misma acción

- **DADO** un control esencial del recorrido que puede probarse con teclado, toque y lector local
- **CUANDO** se ejecuta la comprobación navegable
- **ENTONCES** el foco, nombre accesible, orden, estado y resultado funcional son observables sin depender exclusivamente de color, movimiento, audio o arrastre, y cualquier limitación de validación física queda registrada como pendiente no ejecutada

#### Scenario: Audio fallido conserva texto y juego invitado

- **DADO** un clip ausente, inválido, no decodificable, silenciado o un fallo de red durante el juego
- **CUANDO** se reproduce, repite o continúa mediante un gesto explícito
- **ENTONCES** permanece el texto español accesible, el juego invitado y la navegación siguen funcionando sin reintentos agresivos ni sustitución de locale, y se registra URL cuando exista, `audio_id`, locale y error

#### Scenario: Recursos locales se validan sin reimportar el lote

- **DADO** el manifiesto y los archivos locales ya importados, junto con fixtures sintéticos y red externa bloqueada
- **CUANDO** se comprueba el ID, locale, error y fallback de los recursos aplicables
- **ENTONCES** no se descargan ni reimportan recursos, no se vuelve a contar el inventario de 1.923 MP3, se mantiene separada cualquier fuente TSV, la QA posterior reutiliza los recursos locales sin reabrir la aprobación del lote, y hash, bytes, formato y decodificación permanecen bajo #75–78

#### Scenario: Se conservan las fronteras del contrato transversal

- **DADO** el contrato transversal vigente del 2026-12-11
- **CUANDO** se realiza la QA local
- **ENTONCES** no se modifican infraestructura, DNS, Cloudflare, Pages, workflows, base path, API común, otros repositorios ni mini me, no se despliega ni se navega a sitios públicos, la URL externa no se trata como carpeta física, Múltiplo y Fola conservan sus nombres contractuales y el juego invitado permanece gratuito

#### Scenario: El dictamen distingue APTO, NO APTO y bloqueo

- **DADO** un conjunto de comandos locales, resultados, capturas, trazas y posibles defectos
- **CUANDO** se informa la QA de #83
- **ENTONCES** se emite en español APTO solo con cobertura efectiva de los eventos requeridos, NO APTO con defectos concretos o bloqueo con causa verificable, y nunca se finge certificación de transporte, producción, aprendizaje o trabajo no realizado

#### Scenario: La entrega conserva trazabilidad reproducible

- **DADO** el alcance del issue #83 y el candidato local
- **CUANDO** se prepara la entrega
- **ENTONCES** se conserva la trazabilidad al issue y al PR, se incluyen comandos y resultados reales de las pruebas pertinentes, se registra cualquier bloqueo concreto, y toda nueva clave, texto, ayuda o accesibilidad queda cubierta simultáneamente en `es-419`, `pt-BR` y `en-US`
