# Múltiplo — Calidad, aceptación y validación con usuario

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. AI-06 es criterio de aceptación transversal; pruebas de recorrido, no solo presencia de botón o función. Sustituir asserts obsoletos únicamente con cobertura equivalente nueva. QA local sintético y sin red externa.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Marco normativo vigente — Pilopia (2026-12-07)

La línea base implementada y el alcance aprobado para los próximos incrementos son conceptos distintos. Los issues de la organización [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues) son la fuente ejecutable; #1 y #2 están cerrados, #3 es el siguiente incremento, seguido por #4, #5, #10, #12–#20. #11 permanece disabled y no constituye dependencia. Las decisiones de esta sección y D-PIL-01 a D-PIL-07 de DECISIONS.md sustituyen las prohibiciones históricas incompatibles, exclusivamente para el issue autorizado. No requieren otra decisión humana por el mero hecho de ampliar el MVP. Las specs canónicas OpenSpec describen lo implementado; sus deltas se incorporan mediante cada Change, no anticipadamente.

- Múltiplo es un frontend autónomo en Pilopia/multiplo, con artefacto y publicación independientes. URL pública https://pilopia.com/multiplo/ resuelta por infraestructura existente; no presupone carpeta física, base path ni cambio de Pages, DNS, proxy o workflows. API común objetivo https://api.pilopia.com; un endpoint legado encontrado en el código es línea base, no nuevo destino autorizado ni requisito de migración fuera de #5. No intervenir en sitios históricos de silverman.pro.
- Juego invitado gratuito, local, sin cuenta obligatoria. #3 autoriza identidad Google de adulto, acceso infantil y selección de perfiles autorizados; #4 sincronización voluntaria del progreso y envío de evidencia autorizada; #5 métricas agregadas anónimas separadas, con corte controlado y sin doble contabilización. No crear backend propio ni panel familiar/escolar en Múltiplo.
- Desarrollo y QA autorizados con datos sintéticos y mocks locales. La activación de tratamiento real de datos infantiles requiere resolución jurídica y autorización operativa posterior; no es condición de Explore/Propose/Apply/Verify. No activar envíos reales nuevos por estos Changes. No navegar a sitios públicos ni realizar llamadas remotas en pruebas de Múltiplo; cualquier verificación independiente de la API pública requiere autorización y queda fuera de estos issues.
- Cuarta iteración aprobada: #10 Mundo 1 y niveles/objetivos extensibles, #12 agrupaciones, #13 minijuegos, #14 pistas, #15 retroalimentación, #16 generación determinista, #17 sesiones recuperables, #18 retos opcionales, #19 adaptación determinista, #20 footer. Se implementa incrementalmente, no todo en #3. Mantener cuatro preguntas evaluables y una demostración, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente correctos, repaso excluido, estrellas 0–4, desbloqueos no regresivos y sin tabla 11. Sin castigos ni IA en runtime.
- Los documentos y referencias de silverberdi/multiplo, Request #20/#21/#29/#32/#33/#42–#46 y restricciones originales del MVP son antecedentes de la línea base, no issues numerados del backlog actual. Las evidencias históricas no acreditan los incrementos pendientes. Conservarlas sin convertirlas en nuevos gates.

## Criterios vigentes de QA y cierre
- Ejecutar localmente npm ci (si lockfile), npm run prepare:fola, npm run build:pages, npm test y npm run test:e2e; para #5, npm run test:metrics local tras verificar ausencia de tráfico remoto. Reutilizar scripts y navegadores disponibles; no sustituir pruebas obligatorias por skips ni afirmar PASS sin ejecución.
- Fola: ZIP canónico fijado por RELEASE_URL en scripts/validate-fola-assets.mjs o caché local; checksum e inventario de 490 clips. Descargar solo ese artefacto si falta, antes de QA; no navegar a webs públicas. Mocks/interceptación de toda red externa durante E2E; probar URLs públicas como valores sin abrirlas. No cambiar configuración de publicación.
- P-Q03: Given invitado, When juega, Then no requiere auth. Probar Google callback/error/estado/repetición, perfiles vacíos/múltiples, credencial infantil, recuperación 204, CSRF/refresh/revoke, 401/403/423/429, aislamiento y respuestas tardías.
- P-Q04: importación repetida/parcial, eventos idempotentes, 409 preserva ambas versiones, 403/423 suspende, red perdida conserva cola y checkpoint sin POST duplicado.
- P-Q05: 202 duplicate, 409 terminal, DTO/límites/UTC, cuenta activa sin cookies sobrescritas, corte sin doble envío y flag apagado.
- P-Q10–P-Q19: catálogo y migración; agrupaciones exactas; solución única; ayudas progresivas; refuerzo no evaluable; semilla reproducible; recarga y cierre idempotente; reto opcional; adaptación sin inferir dominio. Mantener pruebas clásicas y cuatro preguntas evaluables.
- P-Q20: SVG local, enlaces exactos, contraste/foco, 360×800, 768×1024, 1280×800, footer ausente durante partida.
- Registrar comandos, códigos de salida, casos aprobados/fallidos/omitidos y evidencia de UI local; PR y validación OpenSpec. La observación con niños, autorización jurídica y producción no son requisitos de cierre técnico. Q-12 y Q-19 históricos se aplican a invitado/ámbito local sin autorización; no prohíben mocks de identidad/sincronización ni métricas aprobadas. Q-16 histórico de interrupción se sustituye en #17 por recuperación de checkpoint; no anticipar ese cambio en #3.

## Registro de línea base e historial

Las secciones siguientes conservan contexto y evidencia anterior. Sus restricciones de alcance, numeración y decisiones pendientes se interpretan como históricas cuando estén expresamente sustituidas por el marco vigente; no son gates adicionales. Las invariantes no sustituidas siguen vigentes.
**Alcance:** MVP v1.2. El objetivo es probar un juego completo y comprensible para un niño de 6 años, no una infraestructura compleja.

## Registro técnico v1.2 — Request #21

Las pruebas deterministas cubren 100 parejas, orientación 2×3/3×2, rondas actual/repaso, alternativas, dominio, migración y almacenamiento defensivo. Chromium cubre 360×667 y el caso visual 10×10 sin overflow. Esto no declara despliegue ni validación presencial.

## 1. Calidad mínima exigible
- **Matemáticas correctas**: grupos, sumas, operaciones y opciones corresponden exactamente.
- **Autonomía**: la navegación es reconocible sin depender de leer instrucciones largas.
- **Accesibilidad funcional**: voz y texto, botones grandes, pantallas adaptadas y feedback que no depende solo de colores.
- **Ausencia de castigos**: errores no bloquean el progreso ni eliminan oportunidades de practicar.
- **Fiabilidad**: puntaje de primer intento, desbloqueo y datos locales consistentes.
- **Privacidad**: invitado sin cuenta obligatoria; identidad opcional y sincronización autorizadas con datos sintéticos; sin anuncios ni transmisión real de datos infantiles antes de autorización.
- **V3-01 histórico (#42)**: historial local, acotado y separado; #4 autoriza sincronización voluntaria con mocks y posterior activación.
- **Sencillez técnica**: sin dependencias ni servicios que no aporten valor directo.

## 2. Escenarios transversales de aceptación
### Q-01 — Primer inicio
**Given** un navegador sin progreso anterior
**When** el jugador pulsa Jugar
**Then** entra a la tabla 1 y la estrella presenta la experiencia mediante texto y voz si está disponible.

### Q-02 — Relación matemática
**Given** la demostración de `3×2`
**When** la pantalla Aprender se presenta
**Then** existen tres grupos con dos manzanas cada uno, la suma `2+2+2=6` y la multiplicación `3×2=6`.

### Q-03 — Preguntas inequívocas
**Given** cualquiera de las cuatro preguntas de una ronda
**When** aparecen las tres alternativas
**Then** son tres opciones diferentes y exactamente una es correcta; su orden no es siempre igual.

### Q-04 — Error con reintento
**Given** una primera respuesta incorrecta
**When** el jugador pide pista y luego acierta
**Then** la ronda continúa sin castigo, pero esa pregunta no cuenta como acierto de primer intento.

### Q-05 — Puntaje y desbloqueo (umbral 3/4 solo tabla 1)
**Given** cuatro preguntas evaluables
**When** tres son correctas al primer intento
**Then** se muestran tres estrellas y se desbloquea el nivel siguiente, si existe.

### Q-06 — Umbral insuficiente
**Given** cuatro preguntas evaluables
**When** dos son correctas al primer intento y dos se corrigen después
**Then** solo obtiene dos estrellas y no se desbloquea un nivel nuevo.

### Q-07 — Fin de la tabla 10
**Given** que la ronda corresponde a la tabla 10
**When** finaliza
**Then** puede repetirla o volver a tablas y nunca se presenta una tabla 11.

### Q-08 — Persistencia local
**Given** que se desbloqueó la tabla 2
**When** se cierra y reabre el mismo navegador sin borrar datos
**Then** la tabla 2 continúa disponible.

### Q-09 — Fallback de voz
**Given** que no se puede usar voz del navegador o está silenciada
**When** se completa el juego
**Then** las instrucciones escritas y las pistas siguen permitiendo terminar la ronda.

### Q-10 — Responsive
**Given** que el juego se abre en celular, tablet o computador
**When** se completan los cuatro tipos de estado (Aprender, pregunta, pista y resultado)
**Then** no existe desbordamiento horizontal ni controles esenciales inaccesibles.

### Q-11 — PWA progresiva
**Given** un navegador que soporta instalación PWA
**When** el usuario agrega Múltiplo como aplicación
**Then** el acceso instalado abre el juego; donde no hay soporte, funciona en el navegador web.

### Q-12 — Sin recolección infantil en juego invitado / sin autorización
**Given** cualquier ronda normal
**When** el usuario juega, acierta, se equivoca y reabre
**Then** no se solicita ni transmite nombre, ubicación, escuela, foto, identificador, credenciales ni perfil.

### V3-01 — historial educativo local
#### Q-13 — No inicia historial al abrir Inicio
**Given** la aplicación se carga sin iniciar una ronda
**When** se consulta `multiplo_learning_history_v1`
**Then** no se ha creado una sesión de juego ni sumado tiempo activo.

#### Q-14 — Primer intento y repaso
**Given** una respuesta se corrige tras un error o la pregunta pertenece a repaso
**When** la actividad se resuelve
**Then** el historial conserva el primer resultado, intentos, pista, origen y par dirigido real una sola vez.

#### Q-15 — Ronda y sesión
**Given** cuatro preguntas completadas y luego otra ronda iniciada antes de volver a Inicio
**When** se confirma el cierre de cada ronda
**Then** ambas rondas pertenecen a una sesión; cada cierre ocurre una sola vez y una ronda incompleta solo se abandona al volver explícitamente a Inicio.

#### Q-16 — Interrupción y tiempo activo
**Given** una actividad guardada queda activa
**When** se oculta la pestaña o se recarga/cierra inesperadamente
**Then** no se suma el periodo oculto ni se inventa hora de fin; la actividad se marca interrumpida al próximo inicio si hay evidencia guardada.

#### Q-17 — Métricas y denominadores
**Given** hay actividad local de varias fechas UTC, tablas y pares dirigidos
**When** se calculan métricas
**Then** se aplican las fórmulas del Issue #42 y los denominadores vacíos producen `null`/«Sin datos».

#### Q-18 — Retención acotada
**Given** hay detalle vencido o el historial excede sus límites
**When** se compacta
**Then** conserva acumulados permitidos en dimensiones fijas y elimina detalle antiguo sin tocar el progreso.

#### Q-19 — Aislamiento, degradación y ausencia de red
**Given** storage está bloqueado, corrupto, lleno o el navegador está desconectado tras cargar
**When** se juega y se registra historial
**Then** el juego/progreso siguen funcionando, `multiplo_progression_v1` permanece intacto y no sale ninguna solicitud con métricas.

**Evidencia de Apply V3-01:** `tests/learning-history.test.js` cubre métricas, fechas UTC, retención, almacenamiento y aislamiento; `tests/learning-history-e2e.test.js` recorre varias rondas reales de UI, reintento/pista, offline, interrupción y documento oculto. `npm test` terminó con 68 aprobadas, 33 omitidas y 0 fallidas. Esta evidencia técnica no declara despliegue ni validación con un niño.

## 3. Matriz de pruebas funcionales
| Área | Pruebas mínimas | Modalidad |
|---|---|---|
| Matemáticas | Todas las combinaciones 1–10 × 1–10; sumas y grupos; distractores únicos | Automatizada prioritaria |
| Generador | Variedad, ausencia de duplicados en ronda si es posible, única correcta | Automatizada |
| Estado | Primer intento correcto; error corregido; 0/4, 2/4, 3/4 y 4/4 | Automatizada |
| Progreso | Primer acceso; secuencia de desbloqueo; repetir niveles; nivel final | Automatizada + manual |
| Voz | Iniciar tras gesto, repetir, silenciar, falta de API | Manual o simulación de API |
| UI | Botones, texto, pistas, animaciones no bloqueantes | Navegador |
| Persistencia | Recarga normal, almacenamiento denegado, datos eliminados | Navegador |
| PWA | Manifiesto, iconos, apertura instalada, fallback web | Dispositivo compatible |
| Recursos | SVG legibles, WAV audibles y volumen discreto | Manual + revisión de rutas |

No inventar un mínimo de 1.000 tests ni instalar múltiples frameworks de automatización para cumplir esta matriz. Primero las invariantes del juego.

## 4. Dispositivos y navegadores
Exigir **al menos una prueba real** de cada formato:
- Celular táctil en orientación vertical.
- Tablet táctil (vertical u horizontal).
- Computador con mouse.

Registrar navegador y sistema operativo reales probados, sin asumir que fueron validados antes de hacerlo. Probar voz y PWA en los navegadores donde esas capacidades existan; un navegador que no soporta PWA no debe fallar la aceptación de la versión web.

### Registro de validación técnica — MVP-04 (Motor de preguntas evaluables)
- **Fecha / Entorno:** Linux x86_64, Chromium/Google Chrome (Puppeteer-core headless/headed execution) y servidor estático local Node.js v22.
- **Formatos y viewports verificados:**
  1. *Celular:* 375×667 px (vertical) y 667×375 px (horizontal) — Sin desbordamiento horizontal (`scrollWidth <= clientWidth`), botones táctiles con altura mínima >= 44px/52px.
  2. *Tablet:* 768×1024 px — Cuadrícula responsive de alternativas y grupos visuales de hasta 5×5 manzanas sin overflow.
  3. *Computador:* 1280×800 px — Interacción fluida con cursor/mouse, teclado y estados focus-visible.
- **Escenarios comprobados:**
  - *Voz activa y fallback sin voz:* Ejecución normal con locuciones Fola pregrabadas y degradación elegante ante fallo de carga o reproducción; los textos visibles y la interacción se mantienen sin bloqueo (Q-09).
  - *Modo silencioso:* El conmutador único silencia tanto locución como efectos WAV (`intento.wav`, `acierto.wav`); el flujo visual y la navegación continúan idénticos.
  - *Pistas contextuales:* En pregunta 4 (multiplicación sin objetos por defecto), pulsar «💡 Pista» revela los `a` grupos de `b` manzanas sin mutar la operación ni las alternativas. En pregunta 5 (selección de operación), la pista visual muestra los grupos correspondientes a la operación objetivo.
  - *Evaluación pedagógica:* Acierto inicial registra la pregunta como acertada; error inicial activa feedback empático «Cuenta otra vez», sonido `intento.wav` y estado `pensando`, permitiendo reintentos ilimitados. Al acertar en un reintento tardío, la pregunta permite continuar pero su registro de primer intento permanece inmutablemente como no acertado.
  - *Evaluación por producto:* En la pregunta 5, la alternativa correcta se determina estrictamente por `a × b = producto objetivo`, no por la posición visual del botón.
  - *Ronda incompleta:* Salir al Inicio desde Juego no corrompe la sesión ni altera la siguiente ronda limpia.
  - *Cierre de ronda:* Entrega a la vista Fin el resumen inmutable de 0–4 aciertos de primer intento, sin avance automático de nivel y habiendo retirado el texto/markup estático de recompensas previo al Change #6.
- **Nota metodológica:** Esta validación corresponde a pruebas técnicas y heurísticas automatizadas/asistidas en entorno local; no constituye validación presencial con niños de seis años.

### Registro de validación técnica — MVP-05 (Progresión de tablas 1 a 10, dominio y persistencia local)
- **Fecha / Entorno:** Linux x86_64, Chromium/Google Chrome (Puppeteer-core) y servidor estático local Node.js v22.
- **Formatos y viewports verificados:**
  1. *Celular:* 375×667 px (vertical) y 667×375 px (horizontal) — Selección de tablas 1 a 10 con tarjetas táctiles accesibles (altura mínima >= 44px), visualización clara de estados abierto/bloqueado, badge textual «Disponible» / «🔒 Bloqueado» y cero desbordamiento horizontal (`scrollWidth <= clientWidth`).
  2. *Tablet:* 768×1024 px — Cuadrícula responsive de 2 columnas de niveles, aviso de almacenamiento no intrusivo y botones de Fin de ronda («Siguiente nivel», «Repetir ronda», «Volver a niveles») adaptados sin solapamiento.
  3. *Computador:* 1280×800 px — Navegación completa mediante mouse y teclado (focus-visible, tabulación natural en niveles disponibles, niveles bloqueados con `disabled` y `aria-disabled="true"`).
- **Escenarios comprobados:**
  - *Estado inicial:* Tabla 1 desbloqueada y disponible; tablas 2–10 bloqueadas sin lógica ni progreso ficticio. El desbloqueo es estrictamente secuencial y prefijo.
  - *Dominio acumulado:* La tabla 1 usa `>=3/4`; una tabla posterior exige dos de las últimas tres rondas calificadas y siete factores distintos acertados inicialmente, muestra en Fin el mensaje de felicitación y ofrece la siguiente tabla sólo cuando corresponde.
  - *Dominio insuficiente con respuestas corregidas:* Los aciertos posteriores al primer intento no cuentan para dominio; la tabla siguiente permanece bloqueada y se ofrece repetir sin penalización adicional.
  - *Conservación ante fallos:* Jugar un nivel ya abierto y fallar no bloquea ni revierte niveles previamente desbloqueados.
  - *Cierre de tabla 10 (invariante v1.2):* Completar la tabla 10 permite repetir o volver a tablas anteriores y nunca muestra ni ofrece una inexistente tabla 11.
  - *Persistencia en localStorage:* Escritura y recarga en el mismo navegador conservan el nivel máximo alcanzado y la preferencia de sonido (`multiplo_progression_v1` y `multiplo_sound_enabled`).
  - *Aislamiento entre navegadores/contextos:* El progreso desbloqueado en un contexto de navegador no se fuga ni afecta a una sesión independiente o incógnita.
  - *Tolerancia y degradación elegante:* Ante `SecurityError`, almacenamiento bloqueado, cuota excedida o JSON corrupto en `localStorage`, la aplicación absorbe el error, inicia de forma segura en memoria en la tabla 1, muestra un aviso breve para adulto y permite jugar la ronda completa sin llamadas de red.
  - *Sonido persistido y voz:* El conmutador silencia efectos y locución, se almacena de forma defensiva y no impide el avance pedagógico de la ronda.
- **Nota metodológica:** Esta validación corresponde a pruebas técnicas deterministas y heurísticas automatizadas en entorno local; no constituye despliegue en producción ni validación presencial con niños de seis años.

## 5. Sesión observacional con el niño
Duración de una ronda: objetivo aproximado 3–5 minutos, sin cronómetro obligatorio.

**Guía para el adulto observador**
1. Iniciar el juego una vez; evitar explicar la respuesta de cada pregunta.
2. Observar si entiende dónde tocar y qué significa cada grupo.
3. Registrar si usa Pista, si pide ayuda y si termina la ronda.
4. Pedirle que cuente un ejemplo con objetos, sin convertirlo en una evaluación escolar.
5. Observar si expresa interés en volver a jugar.
6. Anotar únicamente hallazgos anónimos de la experiencia, por ejemplo «la instrucción 3 fue demasiado larga»; nunca nombre, foto, audio, fecha de nacimiento ni datos personales.

**Resultados a registrar:** bloqueante / importante / mejora sugerida, pantallas afectadas, evidencia reproducible y decisión de producto resultante. Las sesiones reales y sus hallazgos **no están todavía realizadas**.

## 6. Condiciones de salida del MVP
- Q-01 a Q-12 verificadas según el entorno que aplique, con evidencia.
- Sin errores conocidos que impidan completar una ronda.
- Sin respuestas matemáticas incorrectas o ambiguas.
- Efectos y voz no impiden jugar.
- Evaluación cualitativa documentada tras probar con el niño.
- El alcance final coincide con los documentos aprobados y los issues #1–#7.

## 7. Desviaciones
Si se descubre que una regla pedagógica no funciona (p. ej., no entiende «3 grupos de 2»), formular un hallazgo antes de ajustar. No reinterpretar el aprendizaje ni crear nuevas mecánicas sin registrar la decisión y abrir/ajustar el cambio OpenSpec correspondiente.

**Referencias:** [MVP.md](MVP.md), [LEARNING_MODEL.md](LEARNING_MODEL.md), [DECISIONS.md](DECISIONS.md) y [ROADMAP.md](ROADMAP.md).

## 8. V3-03 — validación local de métricas

`npm run test:metrics` ejecuta Worker con D1 local sintética, prueba la outbox en Chromium, construye el artefacto Pages allowlisted y verifica el reporte sintético y el periodo sin datos. Estas comprobaciones no usan D1 remota, no despliegan Worker/Pages y no habilitan transmisión real. El funcionamiento de rutas, permisos y Environment de producción requiere revisión en las cuentas antes de ejecutar workflows manuales.

## 9. Request #4 — evidencia local

`tests/progress-sync.test.js` cubre el contrato con transporte inyectado, UUID sintéticos y almacenamiento en memoria. `tests/progress-sync-e2e.test.js` abre Chromium contra un servidor local y verifica que el invitado puede continuar mientras la sincronización permanece apagada sin solicitudes al API. No se navega a URLs públicas ni se envían datos reales; la ausencia de GET histórico se conserva como limitación contractual.

## 10. Request #161 — Frontera entre pruebas sintéticas con fixtures y aceptación del artefacto real (`H-QA-02`, `H-QA-03`)

- **Inclusión común en `test:unit` y `test:e2e` (`H-QA-02`):** `npm run test:unit` y `npm run test:e2e` incluyen explícitamente las suites existentes de persistencia/privacidad (`#81`: `tests/request-81-persistence-privacy.test.js` y `tests/request-81-persistence-privacy-e2e.test.js`) y QA/aceptación trilingüe (`#82–#86`: `tests/request-82-qa*.test.js` a `tests/request-86-qa*.test.js`), además de `tests/request-161-h01-qa-local.test.js`, ejecutando las pruebas E2E secuencialmente con `--test-concurrency=1`, identificando cada archivo en el log y propagando cualquier fallo con código de salida distinto de cero.
- **Clasificación explícita (`H-QA-03`):** Las suites de `#81` y `#82–#86` incluidas en `test:unit` y `test:e2e` son **pruebas sintéticas** basadas en fixtures, mocks locales y servidor Chromium local con red externa bloqueada (sin llamadas a GitHub Pages ni a `https://api.pilopia.com`).
- **Separación frente a aceptación real del artefacto:** Estas pruebas sintéticas NO sustituyen ni acreditan la aceptación del artefacto real en lo relativo a **voz real** (experiencia audible completa con audio real) ni a los **tres recorridos reales** en navegador. Un **fixture en verde** es únicamente una prueba sintética de contrato/regresión y **no emite dictamen** de aceptación real del artefacto.

## 11. Request #162 — QA infantil de Aventura, accesibilidad, responsive y staging (`H-UX-01`, `H-UX-03`, `H-UX-04`, `H-PERSIST-01`, `H-QA-04`)

- **Cobertura de caja negra (`tests/request-162-h02-e2e.test.js` y `tests/request-162-h02.test.js`):** Entra desde `Inicio`/`Jugar` mediante acciones visibles del navegador (sin llamadas directas a módulos para simular gestos del niño) y recorre las tres fases de Aventura (`calentamiento`, `entrenamiento` y `estiramiento`), cubriendo respuesta correcta, fallo, reintento, uso de ayuda (`#btn-adventure-c02-hint` / `#btn-adventure-challenge-help`), omisión únicamente de reto opcional (`#btn-adventure-skip`) y recarga de estado parcial sin duplicar evidencia ni interacciones.
- **Responsive y accesibilidad por teclado:** Verifica los tres viewports (`360×800`, `768×1024` y `1280×800`) sin desbordamiento horizontal (`scrollWidth <= clientWidth`), recorrido completo por teclado (`Tab` / `Enter` / `Space`) con foco observable y nombres accesibles en controles esenciales, emitiendo diagnóstico `NO APTO` con captura de pantalla ante cualquier fallo y guardando evidencias visuales locales con SHA-256 en `os.tmpdir()`.
- **Aislamiento de red (pre-PR1 vs. `e2e-staging`):** En local (`env -u MULTIPLO_STAGING_URL`) ejecuta contra el servidor del worktree con red externa bloqueada y sin consultar `192.168.0.194`, GitHub Pages ni `https://api.pilopia.com`. Cuando `MULTIPLO_STAGING_URL` está definida (`test:req162:e2e:staging` / `test:e2e:staging`), navega el ambiente privado de staging (`http://192.168.0.194:8101` y, si aplica identidad/progreso, `http://192.168.0.194:8104` con cuentas sintéticas `MULTIPLO_STAGING_*`), bloqueando `localhost`, GitHub Pages y `https://api.pilopia.com`.
- **Dependencias integradas:** `#149`, `#150`, `#151`, `#152`, `#159` y `#160`. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

## 12. Request #163 — Gate H03 de QA de audio: paquete único y reproducción audible real (`H-AUDIO-01`, `H-QA-05`)

- **Validación del paquete único (`tests/request-163-h03-audio-qa-helpers.js`, `tests/request-163-h03-audio-qa.test.js`):** Verifica el artefacto único `dist/pages` (en local) o el paquete servido en `MULTIPLO_STAGING_URL` (en `e2e-staging`), exigiendo exactamente `1.923` MP3 editoriales (`641` por cada locale `es-419`, `pt-BR`, `en-US`), manifiesto raíz y manifiestos por locale concordantes, rutas relativas seguras, `audio_id`s sin duplicados, los `4` WAV de efectos separados (`acierto.wav`, `celebracion.wav`, `clic.wav`, `intento.wav`) y rechazo determinista de cualquier WAV histórico de Fola (`assets/audio/fola/*.wav`), clip ausente o sustitución por fixture.
- **Reproducción audible real desde entrada normal de UI (`tests/request-163-h03-audio-qa-e2e.test.js`):** Recorre `Inicio` / `Jugar` -> `Aventura` y el selector visible `#language-selector-header select.language-selector` mediante acciones reales de usuario en Chromium (sin llamadas directas a `window.__multiploApp.guide.*`), observando con telemetría pasiva sobre `HTMLMediaElement.prototype.play` y decodificación `AudioContext.decodeAudioData` muestras audibles reales (`status === 200`, `decoded === true`, `readyState >= 2`, `duration > 0`, reproducción comprobable) para **entrada** (`phase:warming`), **instrucción** (`activity:*`) y **feedback** (`feedback:retry` / `feedback:success`) en `es-419`, `pt-BR` y `en-US`, además de comprobar que las opciones `[data-answer]` no disparan narración (`numero_*`). Cualquier solicitud HTTP 200 sin decodificación o reproducción audible comprobable marca el locale como `NO APTO`.
- **Aislamiento de red (pre-PR1 vs. `MULTIPLO_STAGING_URL`):** `npm run test:req163:e2e` ejecuta `env -u MULTIPLO_STAGING_URL` sobre `dist/pages` local con red externa bloqueada (sin `192.168.0.194`, GitHub Pages ni `https://api.pilopia.com`). `npm run test:req163:e2e:staging` y `npm run test:e2e:staging` validan contra `MULTIPLO_STAGING_URL` bloqueando `localhost`, GitHub Pages y `https://api.pilopia.com`. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.

## 13. Request #164 — Gate H04 de QA de aceptación integral: matriz 9 combinaciones y tres dictámenes por idioma (`H-QA-01`, `H-QA-03`, `H-PROCESO-01`)

- **Matriz `criterio → prueba → evidencia → dictamen` y emisión de dictámenes (`tests/request-164-h04-acceptance-helpers.js`, `tests/request-164-h04-acceptance.test.js`):** Evalúa de forma determinista las nueve combinaciones obligatorias (`niño`, `familia`, `colegio` × `es-419`, `pt-BR`, `en-US`) usando únicamente cuentas sintéticas autorizadas (`docs/staging-test-accounts.md`: `staging_familia`, `staging_colegio`), ligando todas las evidencias al mismo SHA candidato del frontend y al SHA/versión reportado por Pilopia API staging. Emite tres dictámenes independientes (`es-419`, `pt-BR`, `en-US`) y un dictamen global (`APTO`, `NO APTO` o `NO APTO / BLOQUEADO`), además de incluir pruebas negativas reproducibles (combinación faltante, desajuste de SHA, `/api/v1/health/ready` en `200` con ruta real en `404` sin mocks, tráfico prohibido y credencial fuera de inventario sintético).
- **Recorrido E2E desde UI normal (`tests/request-164-h04-acceptance-e2e.test.js`):** Recorre en Chromium las nueve combinaciones desde la entrada normal de la aplicación (`#language-selector-header select.language-selector`, `#btn-save-progress`, `#btn-child-login`, `#child-login-form`, `#btn-start-game` / `#btn-adventure-start`, `#view-aventura`), guardando capturas con SHA-256 en `os.tmpdir()`.
- **Verificación real de staging y evidencia cruzada:** `req164-lan-acceptance.yml` se ejecuta manualmente en el runner LAN contra el frontend aislado `http://192.168.0.194:8106` y la API privada `http://192.168.0.194:8104`. Verifica `/api/v1/health/ready` y las rutas reales de CSRF, autenticación infantil, perfiles y progreso sin mocks. Para identificar la API, conserva como versión el digest OCI inmutable del contenedor en ejecución y lo contrasta con el digest de la build oficial exitosa del commit de API esperado en GitHub Actions; conserva el commit de origen, digest, run y resultado de esa verificación en el informe, sin simular campos en readiness. El preflight usa `PILOPIA_API_ACTIONS_READ_TOKEN` (solo lectura de Actions en `Pilopia/pilopia-api`); los cuatro secretos de cuentas sintéticas quedan limitados al paso E2E. Además registra la evidencia cruzada (`Pilopia/pilopia-api#62`, `#63`, `#64`, `#65`). En pre-PR1 (`npm run test:req164:e2e`, `env -u MULTIPLO_STAGING_URL`), corre contra servidor local del worktree y API sintética local bloqueando `192.168.0.194`, GitHub Pages y `https://api.pilopia.com`.
- **Dependencias y límites:** Trazado a `#153`, `#154`, `#155`, `#161`, `#162`, `#163`. El workflow de aceptación es manual y exclusivo de #164; no despliega, promueve ni concede permisos de Pages. `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`.
