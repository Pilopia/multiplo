# audio-coverage-matrix Specification

## Purpose

Define una matriz reproducible que compare eventos reales de Múltiplo con los manifiestos de audio activos, documente faltantes y extras por locale e ID, y separe cobertura editorial de inventario aprobado.

## Requirements

### Requirement: Cruza la matriz real de eventos con los tres manifiestos

La matriz SHALL recorrer únicamente familias, fases, retos, logros y vestuario realmente alcanzables en el producto y SHALL emitir filas para `es-419`, `pt-BR` y `en-US` con evento, locale, ID, estado, texto/contexto disponible y referencia de origen. Un evento sin clip SHALL quedar registrado como pendiente y no SHALL certificarse como cubierto.

#### Scenario: Evento con clip válido

- **DADO** un evento real y una entrada válida del manifiesto para un locale
- **CUANDO** se cruza la matriz
- **ENTONCES** registra evento, locale, `audio_id`, texto, contexto y estado válido sin alterar el texto de UI ni inventar otra asociación

#### Scenario: Evento real sin clip

- **DADO** un evento real sin entrada válida en un locale
- **CUANDO** se cruza la matriz
- **ENTONCES** registra el evento, locale e ID disponible o ausente, marca la cobertura pendiente con el error concreto y no la certifica como completa

#### Scenario: No se inventan eventos futuros

- **DADO** una familia, fase, reto, logro o pieza de vestuario que no existe o pertenece a un incremento posterior
- **CUANDO** se construye la matriz
- **ENTONCES** queda fuera de la cobertura exigible y no genera una fila, clave o `audio_id` ficticio

### Requirement: Distingue faltantes, extras y discrepancias

El cruce SHALL distinguir al menos `covered`, `missing`, `extra`, `invalid` y `not-applicable` por evento, locale e ID. SHALL registrar cada discrepancia concreta con URL canónica disponible, ID, locale, evento y error, y SHALL mantener separadas las entradas del manifiesto de los eventos sin asociación.

#### Scenario: Extra del manifiesto

- **DADO** un registro de manifiesto cuyo evento no aparece en el catálogo real
- **CUANDO** se cruza la matriz
- **ENTONCES** se registra como extra con su ID y locale, no se cuenta como cobertura y no se crea un evento en el juego

#### Scenario: ID o evento discrepante

- **DADO** un evento asociado a un ID incorrecto, texto incompatible o locale distinto
- **CUANDO** se valida la fila
- **ENTONCES** se marca como discrepancia o inválida con diagnóstico concreto, no se sustituye el idioma y el texto equivalente permanece disponible

### Requirement: La matriz no reaudita el inventario aprobado

La matriz SHALL tratar el inventario de 1.923 MP3 y sus 641 registros por idioma como referencia aprobada, no como un conteo nuevo. SHALL consumir los manifiestos y fixtures locales de #76–78, mantener independiente el TSV canónico y la carpeta MP3, y no SHALL producir, sintetizar, transcribir, descargar o reproducir audio durante el cruce.

#### Scenario: Cobertura separada del inventario

- **DADO** el inventario aprobado y manifiestos locales con cobertura parcial
- **CUANDO** se genera el resultado
- **ENTONCES** informa cobertura por evento y locale, no vuelve a contar 1.923 MP3 y no certifica el inventario por el solo hecho de tener filas

#### Scenario: Insumo remoto no disponible

- **DADO** que el acceso autorizado al TSV o a una referencia remota falla
- **CUANDO** se ejecuta la validación local
- **ENTONCES** conserva URL, ID, locale y error, continúa con fixtures locales independientes y no afirma importación o cobertura real

### Requirement: La matriz respeta FIFO, QA local y experiencia invitada

La preparación y validación SHALL ejecutarse después de la integración de #78, sustituir únicamente el fragmento correspondiente de #60, no ejecutar #60 completo ni reabrir #53 o sus predecesores, mantener #11 disabled y usar datos sintéticos con red externa bloqueada. La ausencia de audio SHALL conservar texto, accesibilidad, navegación y juego gratuito.

#### Scenario: Se respeta la secuencia autorizada

- **DADO** que #78 es el predecesor inmediato y que existen referencias históricas a #54, #55, #60, #56 y #61
- **CUANDO** se prepara o verifica este Change
- **ENTONCES** se respeta FIFO, esas referencias se tratan como reemplazos y no como gates adicionales, y no se declaran incrementos futuros

#### Scenario: Falta de audio no bloquea el recorrido

- **DADO** un evento pendiente o inválido de la matriz
- **CUANDO** el jugador continúa con teclado, toque o clic
- **ENTONCES** el texto equivalente, los controles accesibles y el juego invitado siguen funcionando sin red ni reintentos agresivos
