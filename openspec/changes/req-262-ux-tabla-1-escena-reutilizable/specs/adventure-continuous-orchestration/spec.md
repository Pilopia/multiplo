## ADDED Requirements

### Requirement: Escena reutilizable de la Tabla del 1 en Aventura

Cuando el jugador recorre la **Tabla del 1** dentro de la experiencia de Aventura existente, el sistema SHALL presentar una escena visual reutilizable compuesta por cuatro momentos secuenciales (`repartir`, `seleccionar`, `conectar` y `cierre`), conservando el inicio directo por Aventura infantil, la identidad global vigente, el funcionamiento sin audio y el guardado automático local por fase, escena y selección o piezas colocadas.

#### Scenario: Calentamiento de repartir una pieza por canasta
- **GIVEN** un jugador en Aventura con la escena inicial de la Tabla del 1 (`3` canastas visibles) y sonido apagado
- **WHEN** Fola demuestra colocando la primera manzana y el jugador coloca una manzana en cada canasta restante mediante arrastre, toque o teclado
- **THEN** cada canasta llena rechaza una pieza adicional destacando una canasta disponible, un arrastre cancelado devuelve la manzana sin penalización y al completar las `3` canastas se anima el conteo mostrando `3 × 1 = 3` sin exigir botón «Comprobar»

#### Scenario: Un error en seleccionar no permite avanzar y se corrige sin reiniciar
- **GIVEN** un jugador en Aventura móvil con sonido apagado en la fase de seleccionar con `5` canastas vacías y `8` manzanas disponibles
- **WHEN** selecciona `4` o `6` manzanas y confirma con la acción única «Listo»
- **THEN** permanece en seleccionar conservando su selección, ve una canasta vacía (si eligió `4`) o la indicación de que sobra una (si eligió `6`) sin borrar lo seleccionado ni revelar el acierto
- **WHEN** ajusta la selección a `5` manzanas y confirma «Listo»
- **THEN** se anima una manzana por canasta mostrando `5 × 1 = 5` y avanza a la transferencia

#### Scenario: La transferencia cambia de contexto y no exige secuencia memorizada
- **GIVEN** que el jugador llega por primera vez a la fase de conectar con `4` platos en un contexto distinto y `1` manzana en cada uno, con opciones `3 × 1`, `4 × 1` y `5 × 1` sin respuesta resaltada
- **WHEN** conecta o selecciona `3 × 1` o `5 × 1`
- **THEN** no puede avanzar a la celebración, mantiene el mismo reto para corregir sin penalización y permite repartir si duda
- **WHEN** conecta o selecciona `4 × 1` mediante flecha táctil/ratón, toque de punto + opción o teclado
- **THEN** avanza al cierre mostrando una celebración breve acorde a lo realizado (`4` grupos de `1` pieza) sin preguntas nuevas ni cifras heredadas

#### Scenario: Guardado automático y recuperación de la escena
- **GIVEN** un jugador que ha avanzado o realizado una selección/colocación confirmada dentro de la escena de la Tabla del 1
- **WHEN** recarga o sale y retoma la Aventura
- **THEN** recupera exactamente la fase, escena y selección o piezas colocadas sin reiniciar el recorrido por accidente

#### Scenario: Reutilización de la escena valida distribución por grupo y no solo total
- **GIVEN** la escena reutilizable parametrizada con tres grupos de dos (`3 × 2 = 6`) en prueba de reutilización sin construir la tabla del 2
- **WHEN** el jugador intenta confirmar una distribución desigual con el mismo total (`3 / 2 / 1`)
- **THEN** bloquea el avance y permite corregir sin reiniciar la escena
- **WHEN** corrige a una distribución igualitaria (`2 / 2 / 2`)
- **THEN** acepta la solución

#### Scenario: Experiencia móvil sin scroll y soporte trilingüe
- **GIVEN** un navegador móvil en viewport `360 × 740` con puntero táctil y sonido apagado
- **WHEN** el jugador recorre los cuatro estados (`repartir`, `seleccionar`, `conectar`, `cierre`) en `es-419`, `pt-BR` o `en-US`
- **THEN** todos los textos y controles se muestran traducidos en el idioma activo sin desplazamiento vertical ni horizontal en ninguno de los cuatro estados
