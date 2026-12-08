# Proposal

## Why

Las pistas actuales ayudan a visualizar la multiplicación, pero no expresan una progresión controlada por pregunta: pueden revelar demasiado pronto la explicación completa y no dejan una frontera clara entre ayuda y evaluación. El incremento autorizado #14 añade pistas progresivas, repetibles y tolerantes a fallos para que el niño pueda comprender la operación sin cambiar el resultado de su primer intento, las estrellas ni el dominio.

## What Changes

- Añadir niveles monotónicos de pista 0–3 por pregunta clásica: grupos visibles/resaltados, conteo acumulado incompleto y explicación completa solo tras una solicitud adicional o un intento fallido de refuerzo.
- Mantener la orientación dirigida `a×b` como `a` grupos de `b`, incluyendo el caso `5×6` y su alternativa explícita sin mezclar ambas representaciones.
- Mantener el enunciado y las tres opciones sin cambios al pedir pistas, y reiniciar el nivel únicamente al cambiar de pregunta.
- Registrar `hintShown`, nivel máximo y acierto con ayuda sin mutar `firstAttemptCorrect`, estrellas, dominio, desbloqueos ni la separación de prácticas no evaluables.
- Conservar un primer intento incorrecto aunque la respuesta posterior sea correcta; permitir texto y visuales cuando el audio esté silenciado, ausente o falle el almacenamiento local.
- Cubrir límites `1×1`, `5×6`, `10×10`, errores, reintentos, pulsaciones repetidas, repetición de voz, cambio de pregunta y regresiones responsive en pruebas locales y navegador local.
- Mantener invitado, HTML/CSS/JavaScript, activos Fola existentes, ausencia de backend propio, servicios externos, IA en runtime, tabla 11 y cambios de publicación o infraestructura.

## Capabilities

### New Capabilities

<!-- No se introduce una capacidad independiente; la ayuda modifica contratos existentes del juego. -->

### Modified Capabilities

- `question-round-engine`: las pistas y el registro de primer intento se vuelven progresivos y monotónicos sin alterar la evaluación clásica.
- `visual-group-multiplication-learning`: las representaciones de grupos y conteo se exponen en niveles incompletos y completos, conservando la orientación matemática.
- `star-guide-voice-text`: la guía repite pistas sin mutar estado y ofrece fallback textual/visual sin audio obligatorio.
- `learning-history-local-metrics`: el historial por pregunta registra uso y nivel máximo de pista, diferenciando acierto con ayuda sin cambiar el resultado inicial.

## Impact

- Afecta los módulos frontend existentes de motor de preguntas, representación de grupos, guía de estrella, estado de ronda e historial local, además de sus pruebas unitarias y E2E.
- No cambia contratos de API, almacenamiento remoto, Worker/D1, Pages, DNS, base path, workflows ni otros repositorios.
- Reutiliza clips, SVG, WAV y manifiestos versionados; cualquier fallo de audio o almacenamiento se degrada a texto/visuales y no impide jugar.
- Requiere actualizar la trazabilidad del requisito #14 y aportar evidencia local de comandos, casos límite, regresiones y pruebas de navegador; no requiere despliegue ni datos infantiles reales.
