# Proposal

## Why

La línea base todavía organiza la experiencia infantil alrededor de una ronda fija y separa prácticas, retos y adaptación de la ruta principal. El issue #53, predecesor FIFO de #54 y correspondiente a AI-02, necesita convertir el juego invitado en una aventura continua de 5–10 minutos con ciclos comprensibles, selección reproducible, retos opcionales y evidencia pedagógica que no confunda ayuda con dominio.

## What Changes

- Introducir una ruta primaria `Jugar/Continuar` con tres fases visibles para el niño: calentamiento, entrenamiento y estiramiento, guiadas por Múltiplo y sin catálogo obligatorio, menú administrativo, cronómetro ni contador fijo.
- Orquestar ciclos configurables con rangos iniciales de 1–3 actividades de calentamiento, 3–7 de entrenamiento y 1–3 de cierre, con cierre natural, continuidad posterior y tolerancia a interrupciones.
- Integrar descubrimiento, práctica, refuerzo y reto contextual dentro del entrenamiento; permitir omitir retos o minijuegos sin penalidad y sin forzar uno en cada ciclo.
- Seleccionar actividades de forma determinista usando semilla, versión, fase, objetivo, historial y evidencia; excluir actividades no habilitadas, evitar repeticiones consecutivas y no repetir instancias exactas salvo refuerzo explícito.
- Priorizar dificultades y evidencia antigua para repaso espaciado, mezclar objetivos actuales, anteriores y anticipación segura, y producir planes reproducibles para perfiles y ciclos distintos.
- Adaptar el siguiente apoyo ante dos errores consecutivos o una solicitud de ayuda, y permitir subir un grado después de dos aciertos autónomos consecutivos cuando los prerrequisitos estén satisfechos, sin usar velocidad, motor, audio o falta de respuesta como capacidad.
- Registrar evidencia por objetivo y factor —primer intento, ayudas, representación, resultado y fecha local— separando práctica guiada, dominio autónomo, historial clásico y estrellas lúdicas.
- Aplicar como regla predeterminada de avance tres aciertos autónomos de cuatro oportunidades recientes, en dos formatos y dos ciclos distintos; reforzar o alternar sin retirar desbloqueos ni bloquear indefinidamente.
- Sustituir en la ruta de aventura las reglas históricas de demostración más cuatro preguntas, umbral 3/4, rondas 2-de-3, siete factores y estrellas por ronda, conservando la semántica `a×b = a grupos de b`, tablas 1–10, ausencia de tabla 11, reintentos ilimitados y ayuda sin presión.
- Mantener invitado gratuito, perfiles aislados, persistencia/recuperación local existente y datos sintéticos; no añadir backend, endpoint, telemetría, IA en runtime, despliegue ni tratamiento real de datos infantiles.
- Reutilizar el catálogo TSV y los MP3 ya aprobados únicamente mediante sus IDs canónicos cuando corresponda al contrato existente; no recontar, producir, sintetizar, transcribir ni regenerar audio. El preflight #60 y la QA trilingüe #61 quedan fuera de este Change.

## Capabilities

### New Capabilities

- `adventure-continuous-orchestration`: ciclos de aventura, fases, retos emergentes opcionales, selección determinista, mezcla de objetivos, adaptación pedagógica, evidencia de dominio y compatibilidad con historial/estrellas.

### Modified Capabilities

- `question-round-engine`: la ruta de aventura sustituye la demostración más cuatro preguntas por actividades evaluables dentro de ciclos flexibles.
- `deterministic-adaptive-practice`: la adaptación de la aventura reemplaza los umbrales y la fase fija de práctica por decisiones sobre evidencia, apoyo y variedad dentro del ciclo.
- `level-progression-local-persistence`: el avance de la aventura reemplaza los umbrales clásicos 3/4, dos de tres rondas y siete factores por el criterio de 3/4 oportunidades autónomas, sin perder desbloqueos ni historial.
- `session-recovery-orchestration`: el checkpoint evoluciona a v2 para planes de aventura de 5–13 actividades y sus tres fases, conservando lectura/migración de v1. Un plan v1 de cuatro actividades se acepta únicamente como excepción de compatibilidad de solo lectura y no como plan de aventura v2 válido.

## Impact

- Frontend HTML/CSS/JS: entrada `Jugar/Continuar`, transiciones de fase, renderizado de actividades, retos omitibles, cierre y estados de recuperación; los textos nuevos usan únicamente el catálogo español existente.
- Motores locales existentes de catálogo, generación determinista, práctica/adaptación, feedback, historial, progresión y recuperación de sesión: integración mediante contratos estables, con retiro seguro de rutas infantiles suplantadas cuando el diseño lo confirme.
- Almacenamiento local: checkpoint versionado del ciclo y evidencia deduplicable, separado por invitado/perfil y compatible con historial y desbloqueos existentes.
- Pruebas unitarias, de integración y E2E locales con red bloqueada, datos sintéticos, semillas y trazas de selección; las comprobaciones de navegador deberán ejecutarse por el executor configurado.
- No se modifican API, Pages, DNS, Cloudflare, workflows, URL pública, base path, otros repositorios, infraestructura, mini me ni sitios históricos. No se despliega.
