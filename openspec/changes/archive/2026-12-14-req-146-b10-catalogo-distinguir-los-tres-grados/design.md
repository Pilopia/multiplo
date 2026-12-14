# Design

## Context

El catálogo local ya expone familias, plantillas y los tres grados, y `generateCatalogActivity` delega la construcción de payloads a la familia correspondiente. La representación B07 tiene además un contrato propio para sus dos plantillas. El delta de B10 debe corregir la dificultad efectiva sin romper planes guardados ni la semántica dirigida. Véase `proposal.md` para la motivación y los delta specs para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Centralizar una política versionada de rangos por grado para las tres familias del Change.
- Hacer que el mismo contexto de objetivo y semilla produzca grado, operandos, representación, ayudas y distractores estables.
- Mantener validación de solución única, objetivo dirigido, reintentos y evidencia de ayuda separados de autonomía.
- Conectar los generadores existentes y la entrada normal de Aventura con pruebas unitarias y E2E locales observables.

**Non-Goals:**

- No rediseñar las otras familias, la orquestación de fases, la progresión, las estrellas ni el almacenamiento.
- No cambiar la semántica `a×b = a grupos de b`, tablas 1–10, audio, textos, API, Pages, infraestructura o despliegue.
- No migrar ni reescribir planes guardados; el comportamiento nuevo aplica a actividades nuevas y los payloads históricos permanecen recuperables.

## Decisions

1. **Política declarativa de grado y rango.** Reutilizar el catálogo como fuente de verdad y añadir una tabla inmutable por familia/grado con `minSecondFactor` y `maxSecondFactor`, además de flags observables de representación, pista y distractores. Esto evita que cada plantilla invente sus propios límites. Se descarta derivar dificultad del nombre del grado porque es precisamente la condición que B10 corrige.

2. **Selección determinista por contexto.** Pasar la tabla, familia, grado, versión y semilla al generador ya existente; seleccionar el segundo factor con el RNG local y validar el resultado antes de devolverlo. Ante dominio incompatible o ambigüedad, descartar/regenerar con la misma semilla y no cambiar el objetivo. Se descarta `Math.random`, reloj o ajuste silencioso del objetivo.

3. **Representación por familia, no por una tarjeta genérica.** Agrupaciones conservará sus grupos/arreglo; Sumas repetidas conservará completar/construir/asociar; Multiplicación conservará sus plantillas B07. Cada familia interpretará los flags comunes dentro de su payload, de modo que el contrato visible sea distinto sin duplicar validadores ni convertir todo en una pregunta de opción múltiple.

4. **Ayuda explícita y no evaluable.** La pista voluntaria se expondrá como ayuda disponible únicamente cuando el grado la declare. El registro de resultado conservará que hubo ayuda y la ruta de evaluación no lo contará como acierto autónomo. Los errores conservan el mismo objetivo y actividad hasta un reintento válido.

5. **Versionado compatible.** Incrementar la versión del catálogo/generador para que los planes nuevos sean auditables. Los planes existentes conservarán su versión, payload y recuperación; no se ejecutará migración destructiva ni se recalculará historial.

6. **Evidencia real desde UI.** La prueba de navegador entrará por `Jugar`/`Continuar`, usará Chromium local, observará la representación y controles visibles, ejercitará error y ayuda, y bloqueará solicitudes externas. La prueba negativa documentará una configuración donde los tres grados compartían el mismo payload/dificultad y debe fallar antes de la corrección.

## Risks / Trade-offs

- **[Risk]** Los rangos se solapan (2–3, 2–6, 4–10), por lo que comparar solo el segundo factor no basta para probar la diferencia. → **Mitigation:** verificar también representación inicial, pista visible/voluntaria y distractores en cada familia.
- **[Risk]** Una regeneración puede agotar el dominio de una tabla o plantilla. → **Mitigation:** validar el dominio antes de publicar, mantener límite determinista y fallar cerrado sin cambiar el objetivo.
- **[Risk]** Cambiar la versión puede confundirse con una migración de sesiones. → **Mitigation:** conservar lectura de versiones previas y aplicar la política solo al generar actividades nuevas.
- **[Risk]** La entrada de Aventura puede seleccionar grados distintos de los fixtures unitarios. → **Mitigation:** añadir un E2E desde la ruta normal y aserciones sobre el payload visible, no llamadas directas a funciones como sustituto del recorrido.

## Migration Plan

No hay migración de datos ni despliegue en este Change. Durante Apply se actualizan el catálogo/generadores y sus pruebas; durante Verify se ejecutan las suites locales con red externa bloqueada. El rollback consiste en revertir el candidato del Change; los planes históricos permanecen legibles porque no se reescriben.
