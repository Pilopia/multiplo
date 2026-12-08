# Múltiplo — Roadmap de producto y entrega del MVP

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. Orden FIFO A01 continuidad, A02 contenido, A03 orquestación, A04 voz, A05 vestuario, A06 QA integral; #11 disabled. No reabrir históricos; números reales se registran en GitHub.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Marco normativo vigente — Pilopia (2026-12-07)

La línea base implementada y el alcance aprobado para los próximos incrementos son conceptos distintos. Los issues de la organización [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues) son la fuente ejecutable; #1 y #2 están cerrados, #3 es el siguiente incremento, seguido por #4, #5, #10, #12–#20. #11 permanece disabled y no constituye dependencia. Las decisiones de esta sección y D-PIL-01 a D-PIL-07 de DECISIONS.md sustituyen las prohibiciones históricas incompatibles, exclusivamente para el issue autorizado. No requieren otra decisión humana por el mero hecho de ampliar el MVP. Las specs canónicas OpenSpec describen lo implementado; sus deltas se incorporan mediante cada Change, no anticipadamente.

- Múltiplo es un frontend autónomo en Pilopia/multiplo, con artefacto y publicación independientes. URL pública https://pilopia.com/multiplo/ resuelta por infraestructura existente; no presupone carpeta física, base path ni cambio de Pages, DNS, proxy o workflows. API común objetivo https://api.pilopia.com; un endpoint legado encontrado en el código es línea base, no nuevo destino autorizado ni requisito de migración fuera de #5. No intervenir en sitios históricos de silverman.pro.
- Juego invitado gratuito, local, sin cuenta obligatoria. #3 autoriza identidad Google de adulto, acceso infantil y selección de perfiles autorizados; #4 sincronización voluntaria del progreso y envío de evidencia autorizada; #5 métricas agregadas anónimas separadas, con corte controlado y sin doble contabilización. No crear backend propio ni panel familiar/escolar en Múltiplo.
- Desarrollo y QA autorizados con datos sintéticos y mocks locales. La activación de tratamiento real de datos infantiles requiere resolución jurídica y autorización operativa posterior; no es condición de Explore/Propose/Apply/Verify. No activar envíos reales nuevos por estos Changes. No navegar a sitios públicos ni realizar llamadas remotas en pruebas de Múltiplo; cualquier verificación independiente de la API pública requiere autorización y queda fuera de estos issues.
- Cuarta iteración aprobada: #10 Mundo 1 y niveles/objetivos extensibles, #12 agrupaciones, #13 minijuegos, #14 pistas, #15 retroalimentación, #16 generación determinista, #17 sesiones recuperables, #18 retos opcionales, #19 adaptación determinista, #20 footer. Se implementa incrementalmente, no todo en #3. Mantener cuatro preguntas evaluables y una demostración, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente correctos, repaso excluido, estrellas 0–4, desbloqueos no regresivos y sin tabla 11. Sin castigos ni IA en runtime.
- Los documentos y referencias de silverberdi/multiplo, Request #20/#21/#29/#32/#33/#42–#46 y restricciones originales del MVP son antecedentes de la línea base, no issues numerados del backlog actual. Las evidencias históricas no acreditan los incrementos pendientes. Conservarlas sin convertirlas en nuevos gates.

## Secuencia ejecutable actual
| Issue | Incremento | Dependencia / salida |
|---|---|---|
| #1, #2 | Publicación independiente | Cerrados; no reabrir ni migrar |
| #3 | Identidad y perfiles | #1 cerrado; invitado y sesión aislada, mocks |
| #4 | Progreso voluntario | #3; conflictos y cola durable |
| #5 | Métricas agregadas | #3 y orden FIFO tras #4; corte simulado |
| #10 | Mundo 1 | #1,#3,#4,#5; catálogo y migración |
| #12 | Agrupaciones | #10 |
| #13 | Minijuegos | #10,#12 |
| #14 | Pistas | #12,#13 |
| #15 | Feedback | #14 |
| #16 | Semillas | #12–15 |
| #17 | Sesiones | #16 |
| #18 | Retos | #12–17 |
| #19 | Adaptación | #12–18 |
| #20 | Footer | Independiente funcionalmente; FIFO después de #19 |
#11: disabled; no ejecutar ni exigir. Un Change por issue; no combinar incrementos sin autorización. Definition of Ready: cuerpo vigente, dependencias anteriores, contratos incluidos, recursos y Gherkin. Definition of Done: pruebas locales reales, OpenSpec, trazabilidad, PR y sin despliegue. Validación jurídica, activación real y observación educativa son actividades posteriores, no gates técnicos. No reordenar FIFO.

## Registro de línea base e historial

Las secciones siguientes conservan contexto y evidencia anterior. Sus restricciones de alcance, numeración y decisiones pendientes se interpretan como históricas cuando estén expresamente sustituidas por el marco vigente; no son gates adicionales. Las invariantes no sustituidas siguen vigentes.
**Versión:** MVP v1.2 · **Estado:** orden propuesto de ejecución a partir del backlog aprobado.

## Entrega v1.2 — Request #21

La ampliación de tablas 1–10, microdesafíos intercalados, dominio acumulado y migración local pertenece al Change `req-21-v2-02-tablas-110-microdesafios-intercala`. La validación técnica local no equivale a despliegue ni a observación presencial.

## 1. Objetivo del roadmap
Llegar **rápido a un juego completo que pueda probar un niño real**, evitando entregas que solo prueban infraestructura o pantallas aisladas. El trabajo se coordina con los issues ya creados: **no se necesita abrir nuevas épicas, proyectos, fases técnicas o tickets para reproducir esta tabla**.

No hay fechas ni estimaciones comprometidas. La secuencia expresa **dependencias y evidencia de salida**, no calendario.

## 2. Trayectoria de entrega
| Hito | Issues existentes | Entregable observable | Condición de salida |
|---|---|---|---|
| H0 — Contexto listo | Documentación (sin issue extra) | Visión, MVP, pedagogía, UX, decisiones, arquitectura, activos, trazabilidad, config OpenSpec | Agente puede comprender qué y por qué antes de planificar |
| H1 — Interfaz y guía | [#1](https://github.com/silverberdi/multiplo/issues/1), [#2](https://github.com/silverberdi/multiplo/issues/2) | Navegación adaptable, estrella, texto y voz | Juego abre en los tres factores de forma; voz tiene fallback |
| H2 — Aprendizaje y preguntas | [#3](https://github.com/silverberdi/multiplo/issues/3), [#4](https://github.com/silverberdi/multiplo/issues/4) | Demostración de grupos, tres tipos de ejercicio, feedback y pistas | Una ronda de 4 preguntas produce respuestas correctas verificables |
| H3 — Progresión y emoción | [#5](https://github.com/silverberdi/multiplo/issues/5), [#6](https://github.com/silverberdi/multiplo/issues/6), Request #21 | Tablas 1–10, dominio acumulado, progreso local y celebración | El niño completa una ronda y puede repetir o avanzar según resultado |
| H4 — Validación MVP | [#7](https://github.com/silverberdi/multiplo/issues/7) | Juego probado en móvil, tablet y computador, más observación con niño | Se cumplen las reglas y se registran hallazgos sin datos personales |

### Dependencias reales (de los issues)
- #1 → #2 y #3.
- #1 + #3 → #4.
- #4 → #5.
- #2 + #5 → #6.
- #1–#6 → #7.

La numeración de esta sección es histórica; el backlog vigente requiere un Change por issue. Los cambios deben seguir el contrato de GitHub y no implementarse fuera del proceso establecido.

## Request #3 — salida documental

La salida de identidad opcional exige pruebas locales con mocks para invitado, Google adulto, perfiles múltiples/vacíos, credencial infantil, recovery, errores 401/403/423/429 y red; la activación productiva de datos infantiles queda fuera del Change.

## 3. Definition of Ready para implementar un issue
- Enlace claro a la intención de producto, contratos y decisión aplicable.
- Alcance explícito, dependencias visibles y recursos disponibles.
- Gherkin suficiente para verificar el resultado sin interpretaciones contradictorias.
- Identificados los casos de error, fallback de voz y reglas matemáticas si aplican.
- Sin requisitos agregados por «comodidad técnica» que cambien la experiencia.

## 4. Definition of Done para el MVP completo
- Las cuatro vistas y el flujo de 5 actividades son jugables de extremo a extremo.
- Las tablas 1–10 funcionan sin errores de matemáticas ni distractores ambiguos.
- Las 4 preguntas evaluables puntúan correctamente solo en primer intento.
- Los bloqueos/desbloqueos y el progreso local sobreviven al cierre del navegador cuando los datos locales se conservan.
- La estrella y sus estados SVG se usan; la voz en español con texto de respaldo y los efectos no bloquean el juego.
- Compatible con toque/clic y sin desbordamiento horizontal en los tres tipos de dispositivo.
- Si el navegador soporta instalación PWA, la instalación es comprobable; si no, el sitio funciona.
- Prueba exploratoria con un niño, centrada en autonomía y comprensión. No es requisito observar una mejora escolar cuantificada.
- No contiene backend propio, publicidad ni telemetría infantil no autorizada; identidad y métricas se incorporan por los incrementos aprobados.

## 5. Secuencia de verificación
1. Pruebas automáticas concentradas en generación de problemas, unicidad de opciones, corrección, puntaje inicial y desbloqueo.
2. Prueba del ciclo completo con voz y sin voz en un navegador.
3. Verificación de layout y controles en celular, tablet y escritorio.
4. Sesión observacional con el niño, sin recopilar datos personales.
5. Clasificar problemas en **bloqueantes** (no puede jugar/entender), **importantes** (puede jugar con fricción) y **mejoras futuras** (no impiden validar MVP).
6. Corregir bloqueantes antes de declarar el MVP jugable. Mejoras no críticas pasan a backlog posterior.

Detalle: [QUALITY_AND_VALIDATION.md](QUALITY_AND_VALIDATION.md).

## 6. Roadmap posterior (hipótesis, **no comprometido**)
La primera evaluación con el niño decide si existe valor para ampliar el producto. Posibilidades, solo si evidencia lo justifica:
- Ajustar ritmo, dificultad y diversidad de ejercicios.
- Mejorar ayudas visuales, accesibilidad o voz.
- Agregar nuevas mecánicas o contenido posterior a tablas 1–10, solo cuando el aprendizaje inicial esté validado y exista un nuevo Change.
- Soporte de más de un niño, reportes parentales o sincronización, **solo con una nueva decisión de privacidad y alcance**.
- Distribución más amplia o modelo comercial; **no están definidos**.

**No crear issues de estas hipótesis como si estuvieran aprobadas.**

## 7. Riesgos que pueden cambiar la prioridad
| Señal | Decisión que debe evaluarse |
|---|---|
| Niño no entiende grupos | Reforzar H2, no abrir mundos nuevos |
| Voz móvil falla | Mejorar texto y modo de repetición antes de cambiar el stack |
| Navegador no instala PWA | Verificar soporte y manifest, conservar uso web |
| Más de 3 opciones confunden | No ampliar: el contrato ya fija tres |
| El juego necesita persistir entre dispositivos | Registrar un cambio de visión y privacidad, no introducir backend en silencio |

## 8. Principio de ejecución
**Primero un juego útil; después refinamientos.** Toda desviación del contrato se documenta en [DECISIONS.md](DECISIONS.md) y se tramita mediante OpenSpec. Ver [OPENSPEC_HANDOFF.md](OPENSPEC_HANDOFF.md).

## 9. V3 — historial y métricas opcionales
- #42 conserva historial y agregados localmente.
- #43 añadió un receptor Worker/D1 aislado, desplegado en la ruta de métricas.
- #44 integró la outbox, Pages allowlisted, pipelines independientes y herramientas manuales de informe; la migración y el Worker están desplegados mediante workflows protegidos. La activación productiva autorizada se ejecuta por etapas y acepta el límite aproximado documentado.
- La transmisión de agregados quedó autorizada y activa en producción el 2026-11-22, después de habilitar primero el Worker y verificar su ruta. Es una señal inicial: puede haber subregistro y los datos no identifican dispositivos o jugadores. Los despliegues productivos siguen siendo explícitos y protegidos; no se activan por push.

### M01 — catálogo de Mundo 1

El Change `req-10-m01-definir-catalogo-extensible-de-mundo` implementa el catálogo local versionado, IDs estables y la frontera de mundos habilitados para Mundo 1. Los objetivos de #12/#13 permanecen como metadatos hasta sus Changes autorizados; build y publicación continúan siendo verificaciones separadas.
