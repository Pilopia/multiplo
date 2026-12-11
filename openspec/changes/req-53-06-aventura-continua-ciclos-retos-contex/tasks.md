# Tasks

## 1. Contratos y censo de la línea base

- [x] 1.1 Inventariar writers, callers y claves de la ronda fija, progresión, historial, checkpoint, retos, localización y audio; verificar el inventario en una nota de Apply trazable a AI-02 y sin modificar código fuera del Change.
- [x] 1.2 Definir el contrato versionado de plan de ciclo, actividad, evidencia y razón de selección; verificar con pruebas unitarias de esquema, semilla estable, perfil aislado y rechazo de actividades no habilitadas.
- [x] 1.3 Mapear las claves de texto y `audio_id` existentes del catálogo español; verificar que no se añadan locales, MP3, llamadas de síntesis ni rutas de producción y que la cobertura trilingüe quede diferida a #61.

## 2. Plan determinista y composición de fases

- [x] 2.1 Implementar la generación pura de calentamiento, entrenamiento y estiramiento dentro de los rangos 1–3, 3–7 y 1–3; verificar composición, ausencia de cronómetro y plan reproducible con semillas fijas.
- [x] 2.2 Integrar descubrimiento, práctica, refuerzo y reto contextual como actividades del entrenamiento; verificar que el reto emerja en contexto, pueda omitirse sin penalidad y no sea obligatorio en todos los ciclos.
- [x] 2.3 Implementar mezcla de objetivos actuales, anteriores y anticipación segura, priorizando dificultad y evidencia antigua; verificar dos perfiles con igual objetivo y distinta evidencia reciben planes o apoyos diferenciados sin contaminación de namespace.
- [x] 2.4 Implementar la política de variedad —sin repetición consecutiva de plantilla/mecánica ni instancia exacta salvo refuerzo— y su fallback determinista cuando no haya alternativas; verificar trazas de razón y ausencia de selección no habilitada.

## 3. Evidencia y adaptación pedagógica

- [x] 3.1 Implementar el registro de primer intento, ayudas, representación, resultado y fecha local por objetivo/factor; verificar que la práctica guiada no se contabiliza como acierto autónomo y que el historial clásico conserva procedencia.
- [x] 3.2 Implementar apoyo tras dos errores consecutivos o solicitud de ayuda —otra representación, menor dificultad o descanso— sin penalidad; verificar que no se usan velocidad, motor, audio ni falta de respuesta como señal.
- [x] 3.3 Implementar la progresión opcional tras dos aciertos autónomos consecutivos y prerrequisitos satisfechos; verificar que puede subir un grado, conserva desbloqueos y no convierte estrellas en dominio.
- [x] 3.4 Implementar la consulta de dominio por 3 de 4 oportunidades recientes, dos formatos y dos ciclos; verificar refuerzo/alternancia cuando no se alcanza, exploración elegible y ausencia de bloqueo indefinido o certificación escolar.

## 4. Flujo infantil, continuidad y compatibilidad

- [x] 4.1 Conectar `Jugar/Continuar` con el orquestador y retirar de la ruta infantil las pantallas/menús suplantados por el ciclo; verificar inicio, transiciones guiadas, cierre positivo y continuidad sin contador administrativo. Evidencia: `tests/adventure-orchestration-e2e.test.js` (35/35 E2E, exit 0).
- [x] 4.2 Evolucionar el mismo checkpoint namespaced de v1 a v2 para planes de aventura de 5–13 actividades, con 1–3, 3–7 y 1–3 actividades en `warming`, `practice` y `closing`; conservar `plan` completo fuera de `state`, límite de 16384 bytes, `namespace`, `profileId`, `productId` y `terminal`; verificar lectura/migración repetible de v1 como excepción de solo lectura, incluido el mapeo de `reinforcement` a `practice` conservando índice, intentos y marcadores, recarga en cada fase, ausencia de evidencia duplicada y salida explícita que no reabra un ciclo abandonado.
- [x] 4.3 Preservar invitado, perfiles aislados, historial previo, desbloqueos y reglas `a×b`, tablas 1–10 y sin tabla 11; verificar migración repetible sin registros fabricados ni pérdida de desbloqueos.
- [x] 4.4 Añadir fallback de texto y manejo específico de audio faltante/fallido/silenciado; verificar continuidad y registro limitado a URL, ID, locale y error concreto.

## 5. Localización, accesibilidad y pruebas

- [x] 5.1 Añadir y validar consignas, ayudas, estados y nombres accesibles en español; verificar cobertura del catálogo existente, navegación por teclado y controles táctiles sin depender solo de color, audio o precisión fina. La cobertura trilingüe se difiere a #61.
- [x] 5.2 Crear pruebas unitarias para selección, variedad, repaso, adaptación, dominio, migración y deduplicación; verificar que cubren los escenarios de `adventure-continuous-orchestration` y mantienen regresiones matemáticas.
- [x] 5.3 Crear pruebas de integración con storage corrupto, cuota, offline, omisión de reto, dos perfiles y tres ciclos; verificar continuidad en memoria, aislamiento y ausencia de llamadas externas.
- [x] 5.4 Implementar y ejecutar las comprobaciones E2E de navegador con el executor configurado, servidor local, red bloqueada y viewport móvil/tablet/escritorio; verificar recorrido invitado completo, recarga por fase, responsive, audio fallback y registrar comandos, semillas, trazas y resultados reales.

## 6. Retiro seguro y cierre documental

- [x] 6.1 Retirar únicamente los callers y superficies infantiles de ronda fija demostrados como suplantados por la aventura, conservar adaptadores necesarios para historial/compatibilidad y verificar ausencia de rutas duplicadas mediante búsqueda y pruebas de regresión. Evidencia: la ruta primaria usa `view-aventura`; `question-engine`/progresión clásica quedan solo para adaptadores y regresiones existentes; `npm test` exit 0.
- [x] 6.2 Ejecutar las suites declaradas proporcionales (`npm run test`, `npm run test:unit` y `npm run test:e2e`) con red externa bloqueada; verificar y documentar resultados, fallos no ejecutados y limitaciones sin afirmar despliegue.
- [x] 6.3 Actualizar trazabilidad y documentación afectada mediante el workflow OpenSpec, vinculando Request #53, AI-02, escenarios, pruebas y recursos; verificar que no se declaran implementados #54–#61, audio producido ni infraestructura.
- [x] 6.4 Preparar el PR obligatorio con evidencia del candidato, revisión independiente y límites de QA; verificar que no se modifica Pages, DNS, proxy, base path, workflows, otros repositorios, mini me ni sitios históricos. Evidencia: `pr-evidence.md`; revisión independiente queda `NOT_VERIFIED / WAITING_CAPACITY`.
