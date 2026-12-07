# Design

## Context

La motivación está en `proposal.md`. La línea base ya tiene historial local y una outbox IndexedDB; el Change debe adaptar el contrato del cliente al endpoint común sin convertir el frontend en backend ni mezclar métricas con progreso. El Issue #5 exige mocks locales, envío deshabilitado por defecto y preservación del destino legado para rollback.

## Goals / Non-Goals

**Goals:**

- Mantener una única fuente de agregación en `learning-history.js` y una única cola durable anónima en `metrics-outbox.js`.
- Validar un DTO cerrado antes de cualquier llamada, con límites numéricos, temporalidad UTC, tamaño y sumas coherentes.
- Separar tres responsabilidades: historial/progreso local, credencial efímera de métricas y entrega idempotente por `batchId`.
- Hacer observable en mocks el ACK, dedupe, reintento, pausa, expiración, concurrencia entre pestañas y no bloqueo de la UI.

**Non-Goals:**

- No cambiar Worker, D1, SQL, workflows, Pages, DNS, proxy, base path ni desplegar.
- No activar transmisión productiva, recopilar identificadores, crear paneles o registrar usuarios únicos.
- No migrar automáticamente lotes inciertos del receptor legado ni alterar las reglas pedagógicas del juego.

## Decisions

### 1. Extender la outbox existente, no crear otro pipeline

La derivación seguirá leyendo los agregados de `learning-history.js` y la entrega seguirá usando la base IndexedDB existente, con un namespace/versionado que permita distinguir origen y destino. Esto evita doble contabilización entre dos colas y conserva límites, retención y comportamiento de rollback. Crear una cola paralela sería más fácil de aislar localmente, pero permitiría que el mismo cierre de ronda se materializara dos veces.

### 2. DTO cerrado y validación pura antes del transporte

Se definirá un validador puro que compruebe claves exactas, UUIDv4, fecha UTC no futura dentro de 100 días, contadores 0..1.000.000, operaciones únicas 1..10, relaciones de sumas, máximo de 4096 bytes y ausencia de `roundsCompleted <= roundsStarted` como regla artificial. La serialización estable se validará antes de llamar a `fetch`; esto hace que errores permanentes sean locales y reproducibles.

### 3. Sesión anónima separada de la sesión de cuenta

El adaptador de métricas usará un `fetch` inyectable, `credentials: 'omit'` y bearer en memoria. No reutilizará el adaptador de progreso ni el contexto de cookies de cuenta. La expiración obtendrá una nueva credencial mediante el contrato de guest sujeto a Turnstile/límites; si el aislamiento no se puede demostrar, el circuito se abre y solo continúa el juego local.

### 4. Máquina de estados de entrega con ACK explícito

Un lote permanece pendiente hasta `202` con `accepted:true`; `duplicate:true` es una aceptación idempotente. Red, 5xx y 429 conservan identidad y avanzan por backoff de 5 y 30 segundos, con tres intentos totales como máximo. 409 y validaciones permanentes pasan a estado terminal; 403/423 pausan el circuito. No habrá polling permanente ni reenvío al cambiar de destino.

### 5. Pruebas por contrato con endpoint local

Los tests inyectarán un servidor/mock localhost y bloquearán destinos públicos. Se cubrirán unitariamente el validador y la máquina de estados, y en Chromium local la IndexedDB real, dos pestañas/contextos, cruce UTC, cierre de ronda y continuidad de audio/progreso. El executor configurado realizará los checks de navegador declarados; no se delegarán a validación humana.

## Risks / Trade-offs

- [Riesgo] Un límite estricto del DTO puede rechazar datos históricos inesperados → [Mitigación] validar y observar el motivo antes de la red, sin descartar el historial ni bloquear el juego.
- [Riesgo] Dos pestañas pueden competir por el mismo cursor → [Mitigación] transacciones IndexedDB, lease/claim atómico y aserciones de `batchId` en E2E.
- [Riesgo] La fecha del dispositivo puede estar desviada → [Mitigación] rechazar fechas futuras o fuera de 100 días y conservar la actividad local sin crear envío inválido.
- [Riesgo] Un bearer efímero puede expirar durante un drenaje → [Mitigación] renovar solo mediante el contrato anónimo, nunca cookies de cuenta; ante fallo, pausar y conservar el lote.
- [Riesgo] La documentación histórica menciona el receptor legado → [Mitigación] declarar explícitamente que permanece solo para rollback y que este Change no lo contacta ni lo retira.

## Migration Plan

1. Añadir el contrato y los tests con transmisión deshabilitada por defecto.
2. Ejecutar QA local con mock, datos sintéticos y Chromium local; inspeccionar que no haya llamadas remotas.
3. Mantener los lotes legados segregados y conservar una ruta de rollback local, sin migración automática.
4. La activación productiva, el corte y cualquier decisión jurídica quedan para una operación posterior explícita; no forman parte de Apply/Verify de este Change.

## Open Questions

No quedan preguntas abiertas que cambien el contrato, el alcance o la descomposición de tareas.
