# integrated-acceptance-language-switching Specification

## Purpose

Define la aceptación local integral posterior a #85 para demostrar el cambio de idioma y la persistencia transversal sin repetir matrices previas ni convertir la evidencia en certificación de despliegue o eficacia educativa.

## Requirements

### Requirement: La aceptación verifica locale dinámico y persistencia de estado

La aplicación SHALL permitir cambiar en tiempo real entre `es-419`, `pt-BR` y `en-US` durante una sesión local. Tras el cambio y una recarga, SHALL conservar el namespace del mismo perfil, el progreso confirmado, la evaluación registrada y la preferencia de idioma; el cambio SHALL actualizar el texto y el atributo de idioma sin sustituir silenciosamente el locale por otro.

#### Scenario: Conservar progreso, evaluación y preferencia al cambiar idioma

- **DADO** el mismo perfil sintético con progreso y evaluación existentes
- **CUANDO** cambia el idioma en tiempo real y se recarga la aplicación
- **ENTONCES** se conservan el progreso, la evaluación y la preferencia de idioma del perfil, y solo se actualiza el contenido al locale seleccionado

#### Scenario: Resolver locale con precedencia y fallback vigente

- **DADO** una preferencia manual válida, una preferencia manual inválida o un navegador soportado
- **CUANDO** se resuelve el locale inicial o se restaura la preferencia
- **ENTONCES** se respeta la precedencia contractual de preferencia manual sobre navegador y se aplica el fallback vigente a `en-US` cuando el valor no es compatible

### Requirement: La aceptación verifica cancelación y degradación accesible de audio

La aplicación SHALL cancelar la reproducción o cola de audio anterior cuando cambia el locale o se inicia una nueva reproducción explícita. Si el audio falta, está silenciado, falla o es rechazado, SHALL mantener visible el texto equivalente del locale activo, permitir continuar y no realizar reintentos agresivos ni sustituir el idioma.

#### Scenario: Cambio de idioma cancela el audio anterior

- **DADO** un audio del locale anterior en reproducción o pendiente
- **CUANDO** el usuario cambia de idioma o inicia otra reproducción explícita
- **ENTONCES** el audio anterior queda cancelado, no se solapan reproducciones y el texto visible corresponde al locale activo

#### Scenario: Fallback textual ante audio no disponible

- **DADO** un recurso ausente, silenciado o rechazado por un mock local
- **CUANDO** el usuario continúa, repite o navega mediante toque o teclado
- **ENTONCES** el texto equivalente, el foco y la navegación permanecen disponibles, el juego invitado continúa y no se contacta la red externa

### Requirement: La consolidación emite dictámenes independientes y conclusión global

La entrega SHALL consumir los dictámenes ya emitidos de #83, #84 y #85 como entradas independientes, sin repetir importaciones, conteos de inventario ni matrices completas. SHALL informar un dictamen por locale, una conclusión global, faltantes concretos, resultados, límites y bloqueos; la conclusión global SHALL ser `NO APTO` si cualquier dictamen es `NO APTO`, y no SHALL certificar cobertura cuando exista un faltante.

#### Scenario: Dictamen NO APTO propaga a la conclusión global

- **DADO** tres dictámenes independientes de #83, #84 y #85 con al menos uno `NO APTO`
- **CUANDO** se consolidan sus resultados junto con la evidencia específica de #86
- **ENTONCES** cada locale conserva su dictamen, la conclusión global es `NO APTO`, y se listan el faltante o defecto, el resultado observado y el límite aplicable

#### Scenario: Consolidación sin repetición de matrices

- **DADO** dictámenes previos y recursos locales ya importados
- **CUANDO** se prepara la aceptación de #86 con red externa bloqueada
- **ENTONCES** se reutilizan sus referencias sin reimportar, recontar los 1.923 MP3, descargar TSV/MP3 ni ejecutar nuevamente las matrices completas de #83–#85

### Requirement: Los defectos distinguen acceso, catálogo y TSV

Cada defecto concreto SHALL identificar la URL cuando exista, el ID del recurso, el locale y el error observado. La evidencia SHALL distinguir un fallo de acceso o transporte del recurso de un fallo de catálogo o asociación, y SHALL tratar el acceso al TSV canónico como una fuente independiente del catálogo de audio.

#### Scenario: Reportar un defecto de acceso separado del catálogo

- **DADO** un recurso con URL e ID conocidos cuyo acceso falla mientras el catálogo contiene o no contiene su entrada
- **CUANDO** se registra el defecto
- **ENTONCES** el informe incluye URL, ID, locale y error, indica separadamente el resultado de acceso y el resultado de catálogo, y no infiere uno a partir del otro

#### Scenario: TSV independiente del catálogo

- **DADO** un fallo de acceso al TSV canónico y un catálogo local disponible
- **CUANDO** se consolida la evidencia
- **ENTONCES** el TSV queda reportado como bloqueo o resultado independiente, sin sustituirlo por el catálogo ni reabrir la aprobación de recursos locales

### Requirement: La evidencia respeta límites de privacidad, alcance y entrega

La aceptación SHALL ejecutarse solo con mocks, datos sintéticos y red externa bloqueada dentro de la PWA autónoma de Pilopia/multiplo. SHALL conservar el juego invitado, no crear datos infantiles reales, no declarar despliegue ni eficacia clínica o pedagógica y SHALL registrar comandos, resultados reales, límites y bloqueos sin afirmar trabajo no realizado.

#### Scenario: Entrega reproducible sin despliegue ni datos reales

- **DADO** el candidato local de #86 y sus fixtures sintéticos
- **CUANDO** se ejecutan las comprobaciones pertinentes y se entrega el resultado
- **ENTONCES** se registran comandos y códigos de salida reales, no se realizan llamadas públicas ni despliegues, el juego invitado sigue disponible y cualquier bloqueo concreto queda explícito
