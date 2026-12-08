# Proposal

## Why

Tras las pistas progresivas de #14, un error todavía puede dejar al niño sin una explicación contextual que conecte su respuesta con la cantidad representada. Este incremento añade una respuesta breve, concreta y no punitiva, y permite cambiar de estrategia después de dificultad reiterada sin contaminar la evaluación de la ronda.

## What Changes

- Añadir retroalimentación contextual para el primer error, conservando la pregunta y sus opciones, mostrando la relación matemática entre la representación correcta y la respuesta elegida cuando exista una representación válida.
- Registrar `firstAttemptCorrect` de manera inmutable una sola vez y mantener separados los aciertos posteriores, los intentos, las pistas y la evidencia de refuerzo.
- Ofrecer opcionalmente «Otra forma» después de dos errores consecutivos, con representaciones equivalentes por grupos, suma, conteo o arreglo, y un ejercicio equivalente distinto de práctica separada.
- Permitir volver a la pregunta original conservando su estado, reintentar, pedir ayuda o volver a Inicio sin penalización ni límite de reintentos.
- Mantener la demostración inicial, las cuatro preguntas evaluables, las estrellas, el dominio, los desbloqueos, la modalidad voz/texto, el fallback local y los recursos autorizados.
- Cubrir con pruebas unitarias y de navegador local los casos representables, distractores no representables, refuerzo no evaluable, persistencia de estado, accesibilidad y regresiones.
- No modificar infraestructura, publicación, base path, API pública, repositorios externos, #11 ni la activación de tratamiento real de datos infantiles.

## Capabilities

### New Capabilities

- `contextual-feedback-strategy`: Retroalimentación matemática contextual, cambio opcional de estrategia y práctica de refuerzo aislada tras dificultad reiterada.

### Modified Capabilities

- `question-round-engine`: Registrar el primer intento de forma inmutable y añadir feedback, reintentos, apoyo y refuerzo sin alterar la evaluación.
- `visual-group-multiplication-learning`: Proporcionar representaciones equivalentes contextualizadas y omitir representaciones inventadas para distractores no representables.
- `star-guide-voice-text`: Exponer el nuevo feedback con voz de Fola disponible y texto de respaldo no bloqueante.

## Impact

- Afecta el motor local de preguntas, el estado efímero de la pregunta y las vistas/controladores de la ronda en HTML/CSS/JavaScript.
- Reutiliza catálogo, grupos, arreglos, SVG y audios Fola existentes; no añade dependencias, backend, IA en runtime ni servicios externos.
- Añade pruebas unitarias y E2E locales al inventario existente. La progresión y el almacenamiento local solo reciben evidencia evaluable ya separada; el refuerzo no escribe estrellas, dominio, desbloqueos ni rondas calificadas.
- La validación se ejecutará en localhost con datos sintéticos y mocks, sin cambiar Pages, DNS, proxy, workflows ni otros repositorios.
