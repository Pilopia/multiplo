# accessible-activity-catalog Specification

## Purpose

Define un catálogo local y accesible de actividades matemáticas variadas que pueda generarse, validarse y reproducirse dentro del juego invitado sin servicios externos.

## Requirements

### Requirement: Catálogo versionado de familias y plantillas

El sistema SHALL exponer un catálogo versionado con las familias Agrupaciones, Sumas repetidas, Series/conteo, Patrones, Multiplicación y Memoria/asociación. Cada familia SHALL declarar objetivos, fases elegibles, grados de exploración visual, resolución con apoyo y autónoma, al menos tres plantillas materialmente distintas y al menos dos mecánicas distintas.

#### Scenario: Inspección del catálogo completo
- **GIVEN** se carga el catálogo local vigente
- **WHEN** se inspeccionan sus familias
- **THEN** cada familia contiene objetivos, fases, tres grados, tres plantillas materialmente distintas y dos mecánicas que no difieren solo en números o posición

### Requirement: Plantillas con dominio y ayudas declarados

Cada plantilla y grado SHALL declarar, cuando corresponda, ejemplo fácil, medio y autónomo, rango, solución, distractores, feedback, pistas progresivas, criterio de finalización y alternativa accesible. SHALL declarar al menos diez instancias válidas distintas cuando el dominio lo permita; los dominios pequeños SHALL enumerarse exhaustivamente y justificar su límite.

#### Scenario: Plantilla lista para generación
- **GIVEN** se solicita una plantilla habilitada
- **WHEN** se consulta su contrato
- **THEN** están disponibles sus parámetros de dificultad, solución, ayudas, feedback, finalización y alternativa accesible, y su inventario de instancias cumple el mínimo o la justificación exhaustiva

### Requirement: Mecánicas accesibles sin presión

Las actividades SHALL poder resolverse con ratón, toque o teclado y SHALL ofrecer una alternativa que no requiera arrastre ni precisión fina. SHALL mostrar feedback textual, no depender de color o sonido, no usar cronómetro, no requerir voz de entrada ni STT, y no usar micrófono ni almacenar audio infantil.

#### Scenario: Resolución equivalente sin arrastre
- **GIVEN** una actividad admite ordenar, arrastrar, conectar o construir
- **WHEN** el jugador usa teclado o controles seleccionables
- **THEN** puede completar la misma solución lógica con feedback textual y sin cronómetro, audio obligatorio o entrada de voz

### Requirement: Familias con validación matemática específica

Los validadores SHALL comprobar la regla matemática de cada familia: igualdad y orientación en agrupaciones; correspondencia de fichas y conexiones en sumas repetidas; pasos, inicios, tablas elegibles y ausencia de negativos en series/conteo; reglas explícitas y solución única en patrones; expresión dirigida `a×b` en multiplicación; y equivalencias en memoria/asociación sin tratar velocidad o memoria como error matemático.

#### Scenario: Agrupación de total correcto pero desigual
- **GIVEN** una agrupación tiene el total correcto y grupos desiguales
- **WHEN** se valida
- **THEN** se rechaza la representación y se informa que debe conservar igualdad y orientación

### Requirement: Audio diferido y fallback local

El catálogo SHALL conservar keys/audio IDs canónicos sin producir ni regenerar audio. Si un audio o el almacenamiento local falla, la actividad SHALL continuar con texto y controles locales, sin llamada externa ni cambio de identidad determinista.

#### Scenario: Fallo puntual de audio
- **GIVEN** falla la reproducción de un audio asociado a una actividad
- **WHEN** se presenta la instrucción o feedback
- **THEN** se muestra el texto equivalente, la actividad sigue disponible y no se reabre la auditoría del lote ni se solicita producir audio

### Requirement: Catálogo textual en el español existente

Las nuevas claves, consignas, ayudas, feedback y nombres técnicos visibles SHALL tener entradas verificables en el catálogo local único de FOLA (`docs/FOLA_ADVENTURE_CATALOG.json`, `language: "es"`), cuyos textos se almacenan en `clips[].text`. El build SHALL generar desde ese catálogo un recurso textual publicado dentro de la allowlist del artefacto Pages (`js/` o `assets/`) para que la actividad pueda utilizar el texto en runtime, sin duplicarlo manualmente. No se inventan pantallas futuras ni se depende de una sesión remota; no se añade una capa de internacionalización en este Change.

#### Scenario: Texto del catálogo disponible en runtime
- **GIVEN** una plantilla añade una clave textual o de accesibilidad
- **WHEN** se valida el catálogo de traducciones
- **THEN** la clave corresponde a un registro del catálogo local de FOLA con `language: "es"` y `clips[].text` no vacío, y ese texto está disponible en el recurso runtime generado dentro de `js/` o `assets/`

### Requirement: El catálogo declara las dos plantillas de multiplicación de B07

El catálogo SHALL declarar `multiplicacion-template-2` para encontrar la operación que corresponde a un objetivo numérico y `multiplicacion-template-3` para relacionar grupos con una expresión. Cada plantilla SHALL conservar la orientación dirigida `a×b = a grupos de b`, factores 1–10, objetivo, solución única, feedback, pistas y alternativa accesible.

#### Scenario: Inspección de las plantillas B07
- **DADO** el catálogo local de Multiplicación
- **CUANDO** se consultan las plantillas B07
- **ENTONCES** aparecen ambas plantillas con sus objetivos, grados, solución, feedback y alternativa sin arrastre ni precisión fina

### Requirement: Los grados cambian guía y complejidad, no el objetivo

Las plantillas B07 SHALL ofrecer exploración visual, resolución con apoyo y resolución autónoma. Para Agrupaciones, Sumas repetidas y Multiplicación, los grados SHALL diferenciarse de forma observable en la representación inicial, la guía y los apoyos: exploración SHALL mostrar la representación completa o visible y dos distractores simples; apoyo SHALL mostrar una representación incompleta y/o una pista voluntaria; autónoma SHALL iniciar sin representación ni pista visible. Los grados SHALL mantener el mismo objetivo matemático dirigido, la semántica `a×b = a grupos de b`, una solución única y no SHALL introducir cronómetro, velocidad o castigo.

#### Scenario: El grado conserva la equivalencia
- **DADO** un objetivo dirigido válido y sus tres grados
- **CUANDO** se generan las variantes de cada grado
- **ENTONCES** cambia la guía o complejidad observable, pero la operación o arreglo válido que se debe reconocer sigue representando el mismo objetivo

#### Scenario: Las tres familias muestran apoyos distintos
- **DADO** el mismo objetivo y una semilla por familia para Agrupaciones, Sumas repetidas y Multiplicación
- **CUANDO** se comparan exploración, apoyo y autónoma
- **ENTONCES** exploración muestra la representación visible con dos distractores simples, apoyo muestra una representación incompleta o una pista que el niño puede pedir, y autónoma no muestra representación inicial ni pista visible

#### Scenario: La ayuda no resuelve ni penaliza
- **DADO** un niño que comete un error en cualquiera de los tres grados
- **CUANDO** reintenta o solicita la pista voluntaria
- **ENTONCES** se conserva el objetivo, la solución sigue siendo única, la ayuda por sí sola no acredita el acierto y no se aplica penalización
