# Design

## Context

El orquestador crea planes v2 con una selección determinista de plantillas y delega la construcción del payload al catálogo local. La ruta común ya conserva `table`, `objective`, `selection`, `source`/procedencia y el plan completo en el checkpoint; el problema es que algunas familias generan `a`, `b`, grupos, pasos o pares independientemente de la tabla del plan. Véase `proposal.md` para la motivación y los deltas para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Introducir un único contexto dirigido de objetivo para la generación de actividades evaluables nuevas.
- Mantener la semántica dirigida `a×b = a grupos de b`, dominio 1–10, determinismo por semilla y variedad existente.
- Hacer trazable en cada payload el objetivo/factor que justifica su evaluación y excluir del crédito actual los repasos ajenos.
- Mantener intactos los planes v2 persistidos, su serialización y la recuperación existente.
- Cubrir con pruebas positivas y negativas todas las familias afectadas y la distribución de 100 semillas para tablas 2 y 5.

**Non-Goals:**

- No cambiar `ADVENTURE_PLAN_VERSION`, el formato de checkpoint, la API, la persistencia, Pages, workflows ni infraestructura.
- No rediseñar el catálogo, crear nuevas familias, alterar el número de actividades o convertir retos/refuerzos en evaluación.
- No hacer que un repaso deje de existir; solo se conserva su procedencia y se evita acreditarlo como práctica del objetivo actual.
- No añadir red, cuentas, datos infantiles reales, IA en runtime ni despliegue.

## Decisions

### 1. Pasar el contexto de objetivo a los generadores locales

El orquestador calculará un contexto inmutable a partir de `table`, `objective`, fase, semilla y metadatos de repaso, y lo pasará a las rutas de generación de `activity-catalog.js`. La normalización rechazará tablas fuera de 1–10 y conservará el objetivo declarado como parte de `selection`.

Para cada familia, el contexto se resolverá así:

- Multiplicación: `a` será la tabla activa y `b` seguirá siendo determinista entre 1 y 10. Las variantes de representación reutilizarán la pareja dirigida.
- Agrupaciones y sumas repetidas: el número de grupos o el tamaño se fijará con la tabla activa, según la plantilla; el producto y la suma se derivarán de esa pareja, no de dos factores libres.
- Series/conteo y patrones vinculados: el paso se derivará de la tabla activa con dirección/inicio deterministas y límites válidos; si una plantilla no está vinculada al objetivo, no se declarará evaluable de esa tabla.
- Memoria/asociación: el par grupo-suma, suma-producto u operación-producto se construirá desde la misma pareja dirigida.

Se elige pasar contexto explícito sobre modificar estado global o filtrar después del payload: la validación de dominio ocurre en el punto donde nacen los números y evita producir una actividad matemáticamente ajena que luego se etiquete incorrectamente.

### 2. Validar el objetivo antes de acreditar evidencia

Se añadirá una validación pura de compatibilidad que compruebe la relación entre `activity.objective`, `activity.table`/payload y la tabla habilitada del plan. La selección marcará los repasos con su objetivo real y procedencia; el registro de evidencia y el cálculo de dominio solo aceptarán como práctica actual una actividad evaluable compatible.

Se elige validar por metadatos y payload sobre comparar únicamente textos o IDs de plantilla: los textos son editoriales y no prueban la operación matemática. La validación será negativa para el caso control con ambos factores fuera de la tabla.

### 3. Compatibilidad estricta para recuperación

La regla se aplicará en la rama de creación de planes nuevos. `validateSessionPlan`, `recover` y la migración v1/v2 no reescribirán actividades. Un checkpoint de versión 2 se devolverá con su `plan` y `state` originales, aunque su payload no satisfaga la regla nueva.

Se elige no migrar ni recalcular porque el plan persistido es parte del estado confirmado del niño y el contrato de recuperación exige continuar exactamente lo confirmado. La nueva versión de selección solo será necesaria si una futura modificación cambia el esquema, lo cual está fuera de B08.

### 4. Pruebas y evidencia

La suite unitaria probará la función de compatibilidad, cada familia relevante, 100 semillas de tablas 2 y 5, determinismo, rechazo del control ajeno y serialización. La regresión de sesión usará un plan v2 construido con un payload histórico y verificará igualdad profunda tras recuperación. Si cambia la superficie visible de la actividad, la suite E2E local Chromium/Puppeteer recorrerá la entrada normal con red externa bloqueada; no se ejecutará staging antes de PR1 ni se contactarán Pages/API pública.

## Risks / Trade-offs

- [Risk] Una plantilla de familia puede no admitir directamente el parámetro de tabla → [Mitigation] adaptar el payload en el generador común y validar sus límites; si no puede representar el objetivo, dejarla fuera de las actividades evaluables de ese objetivo, conservando su uso no evaluable cuando corresponda.
- [Risk] La restricción reduce variedad para un objetivo pequeño → [Mitigation] mantener la selección determinista, variar plantillas/mecánicas y permitir repaso explícitamente separado sin acreditación incorrecta.
- [Risk] Un cambio accidental afecta sesiones existentes → [Mitigation] prueba de igualdad profunda del plan v2 recuperado y revisión de que la validación nueva solo se invoque durante generación de planes nuevos.
- [Risk] Payloads históricos no contienen metadatos B08 → [Mitigation] no inferir ni reparar durante recuperación; usar la procedencia y el esquema ya persistidos.
- [Risk] E2E local usa una ruta distinta de la generación unitaria → [Mitigation] conservar una prueba de integración que construya el plan por la entrada normal del orquestador y, solo si aplica UI, añadir el recorrido visible requerido por el contrato.

## Migration Plan

No hay migración de datos ni cambio de versión. Durante Apply se modifica la generación de planes nuevos, se ejecutan las pruebas unitarias/contrato/E2E locales con red externa bloqueada y se registra SHA, comandos, resultados y revisión independiente. El rollback es revertir el commit del Change; los checkpoints v2 existentes no requieren transformación.

## Open Questions

No quedan preguntas abiertas que cambien el contrato o el desglose de tareas.
