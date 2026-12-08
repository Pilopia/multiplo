# Design

## Context

La línea base ya ofrece generación determinista, historial local, checkpoints, pistas, refuerzo opcional y progresión separada. Este Change añade una decisión adaptativa entre esas capacidades; no cambia sus contratos canónicos ni la publicación autónoma. La motivación y el alcance funcional están en `proposal.md`; los comportamientos verificables están en `specs/deterministic-adaptive-practice/spec.md`.

## Goals / Non-Goals

**Goals:**

- Introducir una frontera pura entre snapshot de evidencia y plan adaptativo.
- Hacer explícitos y versionados los modos, umbrales conservadores y frecuencias.
- Mantener inmutables las preguntas ya presentadas y separar adaptación de evaluación, estrellas y desbloqueos.
- Integrar la decisión con el generador, historial, checkpoint y refuerzo existentes sin tráfico remoto.
- Dejar una traza local mínima, técnica y no identificable que permita reproducir la decisión.

**Non-Goals:**

- No calibrar eficacia pedagógica, diagnosticar capacidades ni convertir parámetros provisionales en umbrales escolares.
- No crear recomendaciones remotas, backend, dashboard, cuenta, API de planes ni tratamiento real de datos infantiles.
- No modificar reglas de dominio, cobertura, scoring, audio, infraestructura, Pages, workflows o tabla 11.

## Decisions

### 1. Motor puro con entrada normalizada

El motor recibirá un snapshot normalizado de evidencia local, objetivo habilitado, versión de adaptación, configuración versionada y semilla existente. Devolverá un plan inmutable con modo, acción de apoyo, representación, actividad equivalente opcional, motivo técnico y versión. No leerá reloj, `Math.random`, DOM ni red durante la decisión.

Se elige esta frontera sobre lógica distribuida en la UI porque permite probar empates, ausencia de señales y reproducibilidad sin duplicar reglas. La UI solo presenta la recomendación y el niño conserva la decisión de aceptar, omitir o volver.

### 2. Configuración conservadora y selección estable

Los modos y parámetros vivirán en datos versionados junto al código. El orden de decisión será explícito: validar snapshot y objetivo; usar `standard` como modo base o fallback cuando la evidencia sea insuficiente; consumir el disparador `consecutiveErrors` y la fase `reinforcement` ya producidos por la estrategia contextual, sin volver a detectar errores; ponderar solo señales presentes; resolver empates con una selección derivada de la semilla; emitir el motivo técnico. La configuración no contendrá nombres, edades, etiquetas de capacidad ni umbrales de dominio. La ausencia de recomendación externa no impedirá que la evidencia local seleccione `greater_support` o `greater_challenge`.

Se prefiere una tabla de reglas declarativa a umbrales dispersos en componentes para que futuras evaluaciones escolares puedan revisar parámetros sin cambiar el contrato del motor. La semilla se reutiliza como entrada estable del generador existente, sin introducir otra fuente aleatoria.

### 3. Evidencia como lectura separada de la evaluación y del refuerzo

Se construirá un adaptador de lectura que traduzca los eventos existentes a señales opcionales: primer intento, `consecutiveErrors`, ayudas, autonomía, transferencia, retención y actividad. Las señales ausentes permanecerán ausentes; no se crearán eventos sintéticos. El motor consumirá el único disparador de dos errores y la fase `reinforcement` del contrato `contextual-feedback-strategy`; no implementará una segunda detección, explicación ni ruta de refuerzo. La evidencia de refuerzo se almacenará en el ámbito local compatible, pero no se pasará al agregador de preguntas evaluables ni al cálculo de desbloqueos.

Esta separación evita que el motor pueda mutar el historial o recalificar una pregunta. La adaptación se aplica solo al siguiente elemento no presentado; un checkpoint o actividad ya presentada conserva su identidad.

### 4. Integración no bloqueante

La sesión solicitará una recomendación únicamente al planificar la siguiente práctica o al ofrecer refuerzo. Si el snapshot es inválido, el almacenamiento falla o la recomendación no existe, continuará con `standard` o con la práctica segura ya disponible. La voz seguirá el enrutamiento Fola existente y todo texto nuevo tendrá fallback visible.

Se descarta una integración remota o una cola nueva porque no aporta valor al contrato de M12 y rompería la validación local sin tráfico externo.

### 5. Registro mínimo y aislamiento de namespaces

Cada decisión conservará versión, semilla, entradas de configuración, modo elegido, acción, motivo técnico y referencias locales no identificables necesarias para reproducirla. El registro se asociará al namespace invitado o perfil ya seleccionado y nunca contendrá identidad, edad, escuela, correo o identificadores persistentes nuevos. Cambiar de perfil inicia una lectura distinta y no mezcla snapshots.

### 6. Verificación

Las pruebas unitarias ejercitarán la tabla de decisiones, normalización, empates, fallback, ayuda, repaso y límites de progresión. Las pruebas de navegador local comprobarán que la recomendación se puede aceptar u omitir, que la pregunta presentada no cambia y que audio/storage fallidos no bloquean el flujo. Se usarán mocks y datos sintéticos; la suite inspeccionará que no haya llamadas remotas.

## Risks / Trade-offs

- [Evidencia histórica incompleta] → tratar señales ausentes como desconocidas y elegir `standard`; nunca completar con inferencias.
- [La adaptación puede parecer una nueva evaluación] → mantener el plan adaptativo fuera de estrellas, dominio, rondas calificadas y desbloqueos, con pruebas de regresión.
- [Cambios futuros de configuración rompen reproducción] → persistir versión y configuración efectiva junto a la decisión y rechazar snapshots incompatibles con fallback seguro.
- [Fallo de almacenamiento o audio] → continuar en memoria, mostrar texto y conservar la navegación existente.
- [Parámetros provisionales se interpretan como pedagogía validada] → marcarlos en datos y documentación como pendientes de evaluación escolar, sin etiquetas visibles ni claims de eficacia.

## Migration Plan

No hay migración de infraestructura ni de datos remotos. Durante Apply se añadirá el motor detrás de la frontera de planificación existente, se mantendrá el formato histórico actual y se habilitará la adaptación solo para actividades futuras no presentadas. El rollback consiste en desactivar la configuración adaptativa y usar `standard`; los snapshots e historiales previos seguirán siendo legibles.
