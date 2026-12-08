# Tasks

## 1. Censo y contrato de estado

- [x] 1.1 Auditar los escritores y consumidores del estado de pregunta, pistas, primer intento, cierre e historial en `js/app.js`, `js/question-engine.js`, `js/aprende.js`, `js/star-guide.js` y `js/learning-history.js`; verificar que el inventario quede trazado a los requisitos del Change #14.
- [x] 1.2 Definir e implementar el estado monotónico 0–3 por pregunta y su reinicio exclusivo al cambiar de pregunta; verificar con pruebas unitarias que repetir voz y pulsaciones repetidas no incrementan el nivel.
- [x] 1.3 Separar el registro de ayuda del resultado inicial; verificar que errores corregidos conservan `firstAttemptCorrect=false` y no alteran estrellas, dominio ni desbloqueos.

## 2. Pistas visuales y guía

- [x] 2.1 Implementar la primera pista como grupos dirigidos de `b`, con resaltado cuando ya estén visibles; verificar `1×1`, `5×6` y que el producto no aparece prematuramente.
- [x] 2.2 Implementar la segunda pista como conteo acumulado hasta `(a-1)×b` con hueco, incluido `a=1`; verificar límites `1×1` y `10×10` y ausencia de mutación del enunciado/opciones.
- [x] 2.3 Implementar el salto a explicación completa solo por solicitud adicional desde nivel 2 o intento fallido de refuerzo; verificar que la primera equivocación no la revela automáticamente.
- [x] 2.4 Integrar repetición Fola/textual y fallback de audio, almacenamiento y activos existentes; verificar que silencio, clip ausente o error local no bloquean texto, visuales ni navegación.
- [x] 2.5 Inspeccionar y retirar únicamente cualquier ruta duplicada que revele la explicación completa fuera del umbral; verificar callers restantes y repetir las pruebas afectadas tras el retiro.

## 3. Historial y regresiones automatizadas

- [x] 3.1 Registrar `hintShown`, nivel máximo y acierto con ayuda por pregunta con compatibilidad defensiva para historiales previos; verificar almacenamiento bloqueado/corrupto y ausencia de red.
- [x] 3.2 Añadir pruebas unitarias para progresión, monotonía, cambio de pregunta, error/reintento, orientación `5×6`, límites y conservación de evaluación; verificar escenarios de las deltas `question-round-engine`, `visual-group-multiplication-learning` y `learning-history-local-metrics`.
- [x] 3.3 Añadir pruebas de navegador local para solicitar pistas antes de responder, múltiples pulsaciones, repetir voz, audio apagado/fallido, error seguido de acierto y cambio de pregunta; verificar resultado observable en Chromium sin tráfico público.
- [x] 3.4 Añadir comprobaciones responsive/accessibilidad para `360×800`, `768×1024` y `1280×800`; verificar que no hay desbordamiento horizontal, que el texto no depende solo del color y que los controles siguen utilizables.

## 4. Integración y evidencia del Change

- [x] 4.1 Ejecutar las regresiones del motor, agrupaciones, minijuegos, voz, historial, progresión y responsive; verificar `npm test` y las suites declaradas de `npm run test:e2e` con resultados reales y sin tráfico remoto.
- [x] 4.2 Si corresponde al lockfile y activos locales, ejecutar `npm ci`, `npm run prepare:fola` y `npm run build:pages`; verificar el ZIP Fola autorizado con SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` y el manifiesto de 490 clips sin inventar audios.
- [x] 4.3 Si el diff afecta métricas, inspeccionar primero que el comando sea local y ejecutar `npm run test:metrics`; verificar que no usa API pública ni D1 remota.
- [x] 4.4 Actualizar `docs/TRACEABILITY.md` únicamente con evidencia de Apply real del requisito #14, registrar comandos/códigos/escenarios/archivos/capturas locales aplicables y validar el Change con el CLI OpenSpec.
