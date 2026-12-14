# Proposal

## Why

La familia Patrones ya dispone de generación de secuencias, pero la interacción de Aventura debe distinguir tres aprendizajes observables: reconocer la regla, continuar la secuencia y completar un hueco interior. B05 corrige la ambigüedad pedagógica H-PED-03 con una única dificultad reproducible basada en longitud, sin alterar el generador de series de #137 ni anticipar ayudas de #150.

## What Changes

- Integrar en Aventura tres variantes materialmente distintas para Patrones: reconocer la regla, continuar el patrón y completar un hueco interior.
- En reconocer la regla, presentar exactamente tres alternativas distintas, aceptar solo la regla correcta y no revelar la solución antes de la elección.
- En continuar, mostrar una secuencia con el último término ausente y validar la respuesta visible del niño sin cambiar la secuencia ante distractores.
- En completar, conservar el hueco interior en su posición real y validar únicamente el término que mantiene el paso constante.
- Hacer que la longitud sea el único parámetro de grado: 4 términos en exploración visual, 5 con apoyo y 6 en autónoma; mantener valores entre 1 y 100, paso constante y solución única.
- Mantener semillas deterministas, la interacción no evaluable de Aventura, la convención matemática existente y la separación de estrellas, dominio y desbloqueos.
- No cambiar el generador de series de #137, las pistas o alternativas por grado de #150, la ronda clásica, la infraestructura, la publicación, la API ni los datos persistentes.
- Añadir cobertura negativa y positiva de unidad/contrato y un E2E local desde la entrada normal, con acciones visibles del niño, Chromium/Puppeteer, red externa bloqueada y `MULTIPLO_STAGING_URL` opcional para la etapa posterior al PR1.

## Capabilities

### New Capabilities

- Ninguna.

### Modified Capabilities

- `openspec/specs/optional-sums-patterns-practice`: especificar las tres variantes de Patrones, sus validaciones, alternativas y longitudes por grado sin modificar el generador de series.
- `openspec/specs/adventure-continuous-orchestration`: especificar la presentación de B05 dentro del flujo de Aventura y la conservación de la posición del hueco y del resultado no evaluable.
- `openspec/specs/qa-accessibility-experience-regressions`: añadir QA visible negativa/positiva para reconocer, continuar y completar patrones, incluyendo responsive, teclado/toque, avance único y ausencia de tráfico externo.

## Impact

- Afecta el catálogo/payload y la tarjeta de interacción de Patrones dentro de Aventura, reutilizando el generador de series existente y los controles accesibles.
- Afecta validadores, pruebas unitarias/contractuales y E2E de navegador; la evidencia debe incluir semillas, comandos, resultados, SHA, revisión independiente y captura o clip del recorrido.
- No requiere API, backend, migraciones, cuentas, datos personales, audio nuevo, dependencias externas, cambios de publicación ni despliegue.
