# Design

## Context

El juego ya tiene preguntas evaluables, grupos dirigidos, guía Fola con texto de respaldo e historial local. Este Change añade una progresión de ayuda por pregunta sobre esos contratos existentes; la motivación y el alcance de producto están en `proposal.md`. El repositorio permanece como frontend HTML/CSS/JavaScript, con datos locales, activos versionados y QA local con mocks.

## Goals / Non-Goals

**Goals:**

- Centralizar el estado de pista por pregunta como un valor monotónico 0–3 y separar la acción de mostrar ayuda de la acción de evaluar una respuesta.
- Derivar las tres vistas de ayuda desde la orientación dirigida `a` grupos de `b`, con conteo parcial incompleto antes de revelar la explicación completa.
- Persistir en el registro de la pregunta el uso y nivel máximo de pista, manteniendo inmutable el resultado del primer intento y las reglas de dominio.
- Reutilizar el render de grupos, la guía de estrella, Fola/texto y el manejo defensivo de almacenamiento; cubrir unitarios y navegador local.

**Non-Goals:**

- No cambiar la generación de ejercicios, las tres opciones, las rondas, estrellas, dominio, desbloqueos, tablas 1–10 o la práctica opcional.
- No añadir audio, TTS, IA, backend, API, telemetría nueva, dependencias pesadas ni cambios de Pages, base path o infraestructura.
- No convertir una pista en una respuesta, penalización, criterio de dominio ni evento remoto.

## Decisions

### Estado efímero por pregunta, registro separado de evaluación

El motor de ronda será la autoridad del nivel actual y lo reiniciará al crear la siguiente pregunta. La evaluación conservará su primer resultado en un campo independiente; el registro de ayuda se agregará al finalizar la pregunta sin reabrir ni recalcular ese resultado. Esto evita que reintentos o pulsaciones repetidas contaminen estrellas y dominio.

Alternativas consideradas: derivar el nivel desde el número de clics (rechazado porque repetir voz y re-renderizar no son solicitudes nuevas) y guardar la ayuda como parte del puntaje (rechazado porque mezcla apoyo pedagógico con evaluación).

### Vistas deterministas derivadas de la orientación existente

La ayuda reutilizará la misma convención matemática y renderer de grupos que ya usa Aprende/pistas. Nivel 1 resalta o muestra grupos; nivel 2 genera acumulados hasta `(a-1)×b` con hueco; nivel 3 muestra la explicación completa. La orientación alternativa se rotulará explícitamente cuando proceda y no sustituirá la orientación principal.

Alternativa considerada: representar siempre el producto como suma completa (rechazada porque revela la respuesta en nivel 1/2 y rompe la progresión).

### Umbral explícito para la explicación completa

La primera equivocación conserva feedback empático y permite reintentar, pero no salta por sí sola del nivel 1 a la explicación completa. El salto a nivel 3 ocurre por una solicitud adicional desde nivel 2 o por el intento fallido de refuerzo definido por el contrato. El motor aplicará el límite con una operación idempotente para que múltiples eventos no creen niveles superiores a 3.

Alternativa considerada: revelar automáticamente la solución después del primer error (rechazada por el requisito pedagógico del issue).

### Fallback local sin nuevos recursos

La guía intentará el clip existente solo cuando corresponda y mantendrá siempre el texto/visual. Los errores de reproducción y almacenamiento se absorben como degradación no bloqueante. No se abrirán URLs públicas ni se agregará transporte para registrar pistas.

### Censo de consumidores y retiro seguro

Durante Apply se inspeccionarán los escritores/lectores de estado de pregunta, render de pistas, repetición de voz y cierre de historial en `js/app.js`, `js/question-engine.js`, `js/aprende.js`, `js/star-guide.js` y `js/learning-history.js`, junto con sus pruebas. Se reutilizarán las rutas existentes y se retirará únicamente cualquier rama duplicada que revele la explicación completa antes del umbral; se conservará toda ruta que soporte la pista clásica o la práctica opcional hasta demostrar que no tiene callers. Tras cualquier retiro se repetirán las pruebas afectadas.

## Risks / Trade-offs

- [Riesgo] Un renderer compartido puede invertir `a×b` en un caso límite → [Mitigación] pruebas dirigidas para `1×1`, `5×6`, `10×10`, orientación alternativa y comparación de grupos/conteos.
- [Riesgo] Un reintento tardío puede sobrescribir el primer resultado → [Mitigación] pruebas de estado que congelan `firstAttemptCorrect` al primer intento y verifican estrellas/dominio.
- [Riesgo] Audio o localStorage defectuoso puede bloquear la interacción → [Mitigación] fallback textual/visual, memoria defensiva y E2E con audio ausente, silencio y almacenamiento fallido.
- [Riesgo] Cambios visuales pueden desbordar en operaciones grandes → [Mitigación] comprobaciones de `scrollWidth` y controles accesibles en viewports locales declarados.
- [Riesgo] El registro de pista puede duplicarse al cerrar/reintentar → [Mitigación] una única consolidación por pregunta y pruebas de múltiples pulsaciones/cambio de pregunta.

## Migration Plan

No hay migración remota ni cambio de esquema obligatorio. En Apply se añadirá compatibilidad defensiva para historiales locales que no tengan los nuevos campos: se interpretarán como `hintShown=false` y nivel máximo `0`, preservando los datos existentes. El rollback consiste en retirar el consumidor de los nuevos campos y dejar el resto del historial/progreso intacto; no se borrarán claves locales ni activos.

La verificación ejecutará localmente las suites existentes y las nuevas unitarias/E2E, además de `npm ci` si corresponde, `npm run prepare:fola`, `npm run build:pages`, `npm test` y `npm run test:e2e`. `npm run test:metrics` solo se considerará si el diff toca métricas y después de inspeccionar que opera en local.
