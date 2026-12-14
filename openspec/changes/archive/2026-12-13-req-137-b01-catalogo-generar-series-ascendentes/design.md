# Design

## Context

La motivación y el contrato observable están en `proposal.md` y en la delta de `optional-sums-patterns-practice`. El catálogo actual concentra la generación de `series-conteo` y `patrones` en una misma rama, usa un paso positivo derivado de un factor y fija el hueco en la tercera posición. `validateSeriesActivity` ya reconstruye el término faltante y comprueba diferencias consecutivas, mientras que `validatePatternActivity` reutiliza ese validador y además exige una regla positiva. El cambio debe separar las series sin alterar esa ruta de patrones.

## Goals / Non-Goals

**Goals:**

- Mantener una única fuente local y determinista para payloads de series en `js/activity-catalog.js`.
- Seleccionar dirección, posición de hueco, paso firmado, inicio y guía según plantilla y grado.
- Rechazar antes de publicar cualquier instancia fuera de 1–100, con más de un hueco, solución inconsistente o dirección incompatible.
- Mantener estable el contrato de patrones, las familias existentes y la API pública de validación.
- Cubrir la regresión con pruebas unitarias exhaustivas por semilla y, si la entrada normal expone el catálogo, una comprobación de navegador local observable.

**Non-Goals:**

- No cambiar las reglas de `patrones`, las actividades de ordenar, la ronda clásica, la progresión o la adaptación.
- No introducir nuevas dependencias, endpoints, persistencia, telemetría, audio ni cambios de infraestructura.
- No alterar la publicación Pages, workflows, el servidor de staging ni la API común.

## Decisions

### Separar plantillas de series de patrones en el punto de generación

La rama de `series-conteo` elegirá explícitamente una plantilla ascendente, descendente o de hueco interior; la rama de `patrones` conservará su construcción actual. Esto hace que `template`, dirección y posición sean observables sin inferirlos desde el payload.

Alternativa descartada: mantener una única rama y añadir flags implícitos. Se descartó porque permite que patrones hereden accidentalmente pasos firmados o posiciones de hueco que no les corresponden.

### Generar primero una secuencia completa y ocultar después un único término

Cada instancia se construirá desde una secuencia completa válida. El inicio se elegirá con un límite dependiente del signo y del número de términos para conservar 1–100; después se eliminará el índice autorizado por la plantilla y se conservarán `answer`, `step` firmado y posición. La validación reconstruirá la secuencia y comprobará dirección, diferencias, rango y unicidad.

Alternativa descartada: calcular solo términos visibles y derivar la respuesta durante la validación. Se descartó porque pierde la posición real y permite que un payload aparentemente válido oculte una solución distinta.

### Usar intervalos de paso por grado y no una adaptación dinámica

El grado se mapeará a rangos absolutos fijos: guiado 1–2, apoyo 2–5 y autónomo 3–10. La señal de guía/pista se incluirá en el payload de la actividad, sin cronómetro ni cambio automático de dificultad. Para descendentes, el signo se aplicará después de elegir el valor absoluto.

Alternativa descartada: elegir un paso continuo o ajustarlo según historial. Se descartó porque el Request #137 exige diferencias materiales reproducibles y deja la adaptación fuera del alcance.

### Conservar compatibilidad del validador y del catálogo

Se mantendrán los nombres públicos existentes y la forma general de `terms`, `answer` y `step`; se añadirán únicamente metadatos necesarios para distinguir plantilla, hueco y apoyo. El validador de patrones seguirá exigiendo `rule: +<step>` y no aceptará el contrato de series descendentes.

## Risks / Trade-offs

- [Riesgo] Un límite de inicio mal calculado puede producir 0 o más de 100 en los extremos → generar la secuencia completa dentro del rango y probar límites con 100 semillas por grado y ambas direcciones.
- [Riesgo] Un cambio compartido en la validación puede romper patrones → mantener la ruta de patrones separada y ejecutar la suite existente de patrones como regresión.
- [Riesgo] El metadato de guía diverge del grado visible → derivarlo de una tabla única de configuración y comprobarlo en las pruebas positivas.
- [Riesgo] La prueba negativa pasa por accidente si solo inspecciona campos visibles → validar también dirección, solución reconstruida, signo y posición del hueco.

## Migration Plan

No hay migración de datos ni despliegue manual. En Apply se actualiza el catálogo y sus pruebas dentro del Change; en Verify se ejecutan las comprobaciones unitarias y de navegador local con red externa bloqueada. El rollback consiste en revertir el commit candidato si la suite de regresión falla; no se requiere cambio de esquema ni coordinación con otro servicio.

## Open Questions

Ninguna: el issue fija las tres plantillas, los rangos de pasos, el rango numérico y la prohibición de tocar patrones.
