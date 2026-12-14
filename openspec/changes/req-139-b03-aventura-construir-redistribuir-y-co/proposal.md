# Proposal

## Why

La tarjeta manipulable de agrupaciones todavía representa la construcción como una práctica única, por lo que el niño no distingue entre construir desde cero, redistribuir un total ya dado y completar un arreglo parcial. El issue #139 (B03) completa el valor pedagógico aprobado para agrupaciones dentro de Aventura, conservando la validación de igualdad y permitiendo corregir sin aceptar soluciones que solo coinciden en el total.

## What Changes

- Incorporar en la tarjeta de Aventura tres variantes materialmente distintas: construir grupos iguales desde vacío, redistribuir un total fijo inicialmente desigual y completar un arreglo parcial.
- Definir para cada variante su estado inicial, payload, solución y criterio de finalización; ninguna comenzará resuelta.
- Reutilizar el motor de agrupaciones y sus controles equivalentes de toque, clic y teclado, incluyendo añadir/quitar o trasladar elementos sin exigir arrastre.
- Validar la igualdad dirigida `a×b = a grupos de b`, no solo la suma total; un estado incorrecto conservará los elementos y permitirá corregirlo.
- Mantener la navegación de catálogo separada del arrastre/manipulación de la tarjeta y hacer que la actividad aparezca desde la entrada normal de Aventura.
- Conservar la práctica fuera de dominio, estrellas, desbloqueos y evidencia evaluable, con texto visible y fallback local de audio.
- Añadir pruebas unitarias negativas y positivas, pruebas de contrato y E2E local de navegador con red externa bloqueada, incluyendo evidencia de estados iniciales y del recorrido de corrección.

## Capabilities

### New Capabilities

Ninguna.

### Modified Capabilities

- `interactive-grouping-practice`: extender el contrato de la tarjeta para las variantes construir, redistribuir y completar, sus estados iniciales, validación y controles equivalentes.
- `adventure-continuous-orchestration`: hacer seleccionable la actividad manipulable desde el flujo de Aventura y conservar su procedencia, omisión y separación de la evidencia autónoma.
- `deterministic-activity-generation`: incluir la variante y su payload en la selección reproducible, con soluciones únicas y sin instancias iniciales resueltas.

## Impact

- Afecta los módulos locales del catálogo/generación de actividades, el motor y render de agrupaciones, la tarjeta de Aventura y sus pruebas de unidad/contrato/E2E.
- Reutiliza SVG, textos y motor de guía existentes; no añade backend, API, almacenamiento remoto, dependencias pesadas ni activos externos.
- No cambia Pages, DNS, proxy, base path, workflows, API común, infraestructura ni sitios históricos.
- La validación previa al PR1 será local con Chromium/Puppeteer, datos sintéticos y red externa bloqueada. La prueba E2E podrá parametrizar `MULTIPLO_STAGING_URL` para el workflow posterior, sin ejecutar staging pre-PR1 ni desplegar manualmente.
