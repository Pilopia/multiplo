# Design

## Context

El motor existente expone `createQuestionRound`, generadores de alternativas y selección basada en historial de fallos; `app.js` inicia rondas y `progression.js` conserva progresión local. Las pruebas actuales permiten inyectar una función aleatoria para fixtures, pero el contrato de #16 requiere una entrada determinista completa y una identidad persistible del plan. Véase `proposal.md` para la motivación y las deltas para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Añadir una ruta pura y reproducible de generación dentro del motor existente, con semilla, versión, configuración e historial normalizados.
- Mantener el catálogo de 100 pares, las cuatro preguntas evaluables, el repaso, la orientación `a×b`, las opciones válidas y las reglas de primer intento.
- Persistir una representación serializable del plan y su identidad en el namespace local vigente, tolerando almacenamiento ausente o bloqueado.
- Probar equivalencia exacta, variación, cobertura, ausencia de duplicados, opciones, relectura y regresiones en Node y navegador local.

**Non-Goals:**

- No implementar checkpoints o recuperación de sesión de #17, retos de #18 ni adaptación de #19.
- No cambiar reglas de evaluación, estrellas, dominio, desbloqueos, catálogo habilitado, publicación, API, Pages o workflows.
- No introducir dependencias, backend, telemetría nueva, IA en runtime, audio nuevo ni acceso a red pública.

## Decisions

### Generador determinista local con PRNG derivado de la semilla

Se normalizará una entrada inmutable con `seed`, `generatorVersion`, configuración e historial; un PRNG pequeño y local derivará índices para barajar candidatos, modalidades, posiciones y recursos. La elección evita `Math.random` y reloj durante la generación y permite fixtures estables.

Alternativas descartadas: usar `Math.random` con mocks globales (no reconstruye un plan desde su identidad) y depender de un paquete externo (añade peso y una nueva fuente de variación).

### Selección por fases con restricciones explícitas

La selección formará primero candidatos válidos del catálogo y separará actuales de repaso; después priorizará factores pendientes y fallos ponderados, aplicará la semilla al orden de empates y finalmente validará duplicados, tabla y cardinalidad. Si el catálogo es insuficiente, se permitirá la repetición mínima documentada, sin bucles aleatorios indefinidos.

Alternativa descartada: barajar toda la lista y recortar, porque puede perder cobertura de factores, mezclar repaso con evidencia de dominio o producir duplicados evitables.

### Identidad del plan junto a cada actividad

El plan serializable contendrá versión, semilla, configuración normalizada, snapshot de historial y actividades completas; cada actividad conservará una referencia de identidad suficiente para auditar su origen. La relectura validará la estructura antes de usarla y caerá a estado de sesión si el almacenamiento falla.

Alternativa descartada: persistir solo la semilla y regenerar sin validar configuración/historial, porque una evolución del catálogo o del algoritmo podría cambiar silenciosamente la ronda histórica.

### Reutilización de recursos y compatibilidad

Se conservarán las funciones públicas actuales y las opciones de fixtures existentes mientras `app.js` adopta la entrada determinista para sesiones nuevas. La generación no tocará la práctica opcional ni la capa de audio; los recursos se seleccionarán de los catálogos locales existentes y el texto seguirá siendo la ruta de respaldo.

## Risks / Trade-offs

- [Riesgo] Una nueva versión del generador puede hacer incompatibles planes antiguos → guardar `generatorVersion`, validar versiones admitidas y no sobrescribir un plan válido con otra versión.
- [Riesgo] Un catálogo pequeño no permite cuatro parejas únicas → detectar capacidad antes de seleccionar y documentar la repetición mínima, manteniendo válidas las opciones.
- [Riesgo] El historial corrupto sesga la ponderación → normalizar y descartar entradas inválidas sin bloquear la ronda ni enviar datos.
- [Riesgo] Persistencia bloqueada → conservar el plan en memoria de sesión y permitir continuar, sin prometer recuperación entre sesiones.
- [Riesgo] Cambios de selección rompen progresión → mantener separados actuales/repaso y ejecutar las regresiones de primer intento, dominio, estrellas y desbloqueos.

## Migration Plan

1. Añadir el contrato puro, fixtures y pruebas unitarias sin cambiar las claves de progreso existentes.
2. Integrar la generación de sesiones nuevas en `question-engine.js`/`app.js` y guardar la identidad del plan con tolerancia local.
3. Ejecutar pruebas unitarias, `npm test`, navegador local y `npm run build:pages`; revisar que no haya tráfico público ni cambios de infraestructura.
4. Si se revierte, conservar los datos de progresión y usar la ruta de generación compatible anterior; los planes con versión desconocida se tratan como no reanudables, sin borrar progreso.

## Open Questions

No quedan preguntas abiertas que cambien el contrato o el enfoque aprobado; los checkpoints se resolverán en el Change #17.
