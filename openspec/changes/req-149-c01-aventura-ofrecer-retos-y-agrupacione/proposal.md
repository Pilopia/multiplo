# Proposal

## Why

El recorrido infantil ya dispone de motores de agrupaciones y retos, pero sus entradas históricas pueden presentarlos como prácticas separadas del plan. El issue #149 (C01/A03) necesita convertirlos en actividades contextuales de Aventura para que el niño siga un único recorrido comprensible, con agrupación obligatoria cuando el plan la seleccione y reto opcional sin presión.

## What Changes

- Integrar en el plan determinista de Aventura las actividades de agrupación que el plan marque como obligatorias, respetando calentamiento, actividad central y cierre.
- Presentar los retos disponibles como oportunidades contextuales dentro del recorrido, sin menú infantil de modos independientes.
- Permitir omitir únicamente el reto opcional; omitirlo no cambia puntaje, dominio, estrellas, desbloqueos ni progreso, y devuelve al contexto previsto.
- Retirar de la navegación infantil las entradas directas al catálogo/prácticas anteriores que queden sustituidas por la ruta de Aventura, conservando el acceso adulto existente y las capacidades de administración.
- Mantener los motores, generación determinista, orientación matemática, controles accesibles, invitado gratuito y persistencia/aislamiento ya contratados.
- Añadir pruebas negativas y positivas desde Inicio en navegador local, con red externa bloqueada, y evidencia reproducible del recorrido; preparar compatibilidad con `MULTIPLO_STAGING_URL` sin ejecutar staging antes de PR1.

## Capabilities

### New Capabilities

<!-- No se crea una capacidad nueva: el cambio compone capacidades ya contratadas dentro de Aventura. -->

### Modified Capabilities

- `adventure-continuous-orchestration`: el plan debe distinguir actividades obligatorias de retos opcionales y ofrecer agrupaciones/retos en su momento, sin catálogo infantil ni menú de modos.
- `interactive-grouping-practice`: las tarjetas existentes se consumen como actividad obligatoria seleccionada por Aventura, sin convertir su motor en una ruta infantil independiente ni mezclar su resultado con dominio o recompensas.
- `optional-transition-challenges`: el reto voluntario se presenta dentro del recorrido normal de Aventura y su omisión retorna al contexto sin penalidad, pérdida de progreso o requisito de desbloqueo.
- `optional-sums-patterns-practice`: las seis familias del catálogo se consumen únicamente desde las actividades que Aventura seleccione; no existe entrada infantil directa al catálogo, y se conserva el área adulta autorizada.
- `pedagogical-adventure-qa`: la aceptación debe comprobar desde Inicio el plan con agrupación obligatoria y reto omitible, además de la ausencia de entrada infantil directa al catálogo y la preservación del área adulta.

## Impact

- Afecta la composición/renderizado de planes y la navegación infantil de Aventura, reutilizando los motores existentes de orquestación, agrupaciones y retos.
- Afecta pruebas unitarias y E2E Chromium locales, sus fixtures/semillas y la evidencia de capturas o clip; no autoriza llamadas públicas, datos infantiles reales, backend, API, infraestructura, Pages, workflows ni despliegue.
- Dependencias de implementación declaradas por el Request: #148 y #139; cualquier comportamiento no disponible allí debe quedar como precondición o bloqueo verificable, no inventarse en este Change.
- El área adulta, sus entradas autorizadas y las capacidades de administración permanecen fuera de la retirada infantil.
