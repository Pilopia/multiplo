# Spec Delta

## ADDED Requirements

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
