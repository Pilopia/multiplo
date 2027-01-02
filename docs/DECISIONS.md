# Múltiplo — Registro de decisiones de producto y arquitectura

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. Decisión AI-2026-12-08 prevalece para A01–A06 sobre D-PIL históricas incompatibles: experiencia continua, tres fases, diversidad, voz transversal, guardado automático y vestuario sin presión. Los defaults de diseño de AI son autorizados para ejecución; no requieren gate por contradicción histórica.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Marco normativo vigente — Pilopia (2026-12-07)

La línea base implementada y el alcance aprobado para los próximos incrementos son conceptos distintos. Los issues de la organización [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues) son la fuente ejecutable; #1 y #2 están cerrados, #3 es el siguiente incremento, seguido por #4, #5, #10, #12–#20. #11 permanece disabled y no constituye dependencia. Las decisiones de esta sección y D-PIL-01 a D-PIL-07 de DECISIONS.md sustituyen las prohibiciones históricas incompatibles, exclusivamente para el issue autorizado. No requieren otra decisión humana por el mero hecho de ampliar el MVP. Las specs canónicas OpenSpec describen lo implementado; sus deltas se incorporan mediante cada Change, no anticipadamente.

- Múltiplo es un frontend autónomo en Pilopia/multiplo, con artefacto y publicación independientes. URL pública https://pilopia.com/multiplo/ resuelta por infraestructura existente; no presupone carpeta física, base path ni cambio de Pages, DNS, proxy o workflows. API común objetivo https://api.pilopia.com; un endpoint legado encontrado en el código es línea base, no nuevo destino autorizado ni requisito de migración fuera de #5. No intervenir en sitios históricos de silverman.pro.
- Juego invitado gratuito, local, sin cuenta obligatoria. #3 autoriza identidad Google de adulto, acceso infantil y selección de perfiles autorizados; #4 sincronización voluntaria del progreso y envío de evidencia autorizada; #5 métricas agregadas anónimas separadas, con corte controlado y sin doble contabilización. No crear backend propio ni panel familiar/escolar en Múltiplo.
- Desarrollo y QA autorizados con datos sintéticos y mocks locales. La activación de tratamiento real de datos infantiles requiere resolución jurídica y autorización operativa posterior; no es condición de Explore/Propose/Apply/Verify. No activar envíos reales nuevos por estos Changes. No navegar a sitios públicos ni realizar llamadas remotas en pruebas de Múltiplo; cualquier verificación independiente de la API pública requiere autorización y queda fuera de estos issues.
- Cuarta iteración aprobada: #10 Mundo 1 y niveles/objetivos extensibles, #12 agrupaciones, #13 minijuegos, #14 pistas, #15 retroalimentación, #16 generación determinista, #17 sesiones recuperables, #18 retos opcionales, #19 adaptación determinista, #20 footer. Se implementa incrementalmente, no todo en #3. Mantener cuatro preguntas evaluables y una demostración, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente correctos, repaso excluido, estrellas 0–4, desbloqueos no regresivos y sin tabla 11. Sin castigos ni IA en runtime.
- Los documentos y referencias de silverberdi/multiplo, Request #20/#21/#29/#32/#33/#42–#46 y restricciones originales del MVP son antecedentes de la línea base, no issues numerados del backlog actual. Las evidencias históricas no acreditan los incrementos pendientes. Conservarlas sin convertirlas en nuevos gates.

## Request #12 — aplicación de D-PIL-05 a agrupaciones manipulables

Se autoriza una práctica opcional desde Mundo 1 para construir grupos iguales y visualizar arreglos. La orientación se cambia mediante una acción explícita y conserva el total; la práctica reutiliza la manzana SVG y la guía local con texto de respaldo. Queda fuera de rondas, primer intento, dominio, estrellas, persistencia y desbloqueos. No requiere arrastre, audio nuevo, servicio externo ni almacenamiento adicional.

## Decisiones vigentes de evolución (aprobadas; no requieren reautorización para desarrollo)
| ID | Decisión | Sustituye / delimita | Issue |
|---|---|---|---|
| D-PIL-01 | Frontend independiente en organización Pilopia; URL pública resuelta externamente; preservar publicación | D-023 pendiente; no migrar rutas, DNS o Pages | #1/#2 cerrados; todos |
| D-PIL-02 | Identidad opcional mediante API común, Google adulto y credencial infantil; invitado libre | D-012/D-017/D-020 solo en alcance autorizado | #3 |
| D-PIL-03 | Sincronización voluntaria, namespaces separados, no perder datos; limitaciones reales de API | D-012 y exclusión histórica de sincronización | #4 |
| D-PIL-04 | Métricas agregadas anónimas separadas, migración lógica solo #5, corte real separado | V3 legado y D-017/D-020; no retirar infraestructura | #5 |
| D-PIL-05 | Mundo 1 extensible y prácticas opcionales; pistas, refuerzo, semilla, reanudación, retos y adaptación local | D-003/D-008/D-009/D-025 solo en incrementos autorizados; invariantes clásicos intactos | #10,#12–19 |
| D-PIL-06 | QA sintético local; jurídico y activación productiva separados; no tratar datos infantiles reales | Condiciones históricas de observación presencial como gate técnico; prohibición de red pública en pruebas de estos issues | Todos |
| D-PIL-07 | Footer institucional con identidad Pilopia, crédito y enlaces aprobados, sin CTA durante partida | Atribución histórica Request #45 únicamente al ejecutar #20 | #20 |
D-015 queda actualizado a locuciones Fola pregrabadas y fallback textual, sin nuevos proveedores. D-022 no habilita publicidad/pagos; el juego es gratuito y el apoyo institucional autorizado no constituye pago del juego. #11 permanece deshabilitado.

## Request #3 — aplicación de D-PIL-02 y D-PIL-06

Este Change aplica identidad opcional sin convertirla en requisito del juego: la UI ofrece invitado, Google adulto, credencial infantil y recovery; el adulto selecciona un perfil autorizado y el QA usa solo fixtures sintéticos/locales. No se habilitan datos infantiles reales ni llamadas públicas.

## Registro de línea base e historial

### D-PIL-09 — reto voluntario aislado (#18)

El reto de transición es una práctica opcional, determinista y local. Reutiliza el catálogo, la orientación `a×b`, la demostración, el texto/Fola y los controles existentes, pero mantiene su plan/checkpoint y evidencia fuera de la ronda clásica. Ninguna acción del reto llama a writers de estrellas, historial, dominio o desbloqueo; omitirlo o abandonarlo nunca es requisito para jugar. La tabla 10 no genera tabla 11. El almacenamiento fallido degrada a memoria y no habilita red, backend, IA ni tratamiento infantil real.

Las secciones siguientes conservan contexto y evidencia anterior. Sus restricciones de alcance, numeración y decisiones pendientes se interpretan como históricas cuando estén expresamente sustituidas por el marco vigente; no son gates adicionales. Las invariantes no sustituidas siguen vigentes.

## D-21 — Catálogo y dominio v1.2

Request #21 sustituye los límites históricos 2–5 por tablas dirigidas 1–10, sin modificar el principio de no castigo. Se conserva `multiplo_progression_v1` como clave de migración idempotente hacia el estado v1.2, junto con sonido y fallos válidos. No se añaden TTS, backend, cuentas, analítica ni assets.
**Propósito:** evitar que un agente reabra acuerdos, rellene vacíos como hechos o introduzca soluciones más complejas de lo necesario.

**Estado de los acuerdos:** «Aprobada» = decidida en la conversación de definición del MVP; «Diseño de apoyo» = guía razonable derivada del alcance, revisable sin alterar la intención; «Pendiente» = todavía no decidida.

| ID | Decisión | Estado | Motivo y consecuencias |
|---|---|---|---|
| D-001 | Usuario objetivo: niño de 6 años | **Aprobada** | Lectura y abstracción en desarrollo; lenguaje simple, controles grandes |
| D-002 | Enseñar multiplicación **jugando** | **Aprobada** | Comprender grupos antes que memorizar respuestas |
| D-003 | Experiencia mixta: aprender + desafíos | **Aprobada** | Alternar ejemplo visual y práctica sin convertirse en una clase larga |
| D-004 | Dispositivos: celular, tablet y computador | **Aprobada** | Una web responsive, toque o clic |
| D-005 | Instrucciones con voz y texto | **Aprobada** | Autonomía aunque el niño lea poco |
| D-006 | Mascota: estrella amarilla | **Aprobada** | Guía cercana, cuatro estados expresivos simples |
| D-007 | Tablas 1–10 con factores 1–10 y dominio acumulado | **Aprobada por Request #21** | Sustituye los límites históricos v1.0; progresión gradual sin tabla 11 |
| D-008 | Cinco actividades por ronda: 1 ejemplo y 4 preguntas | **Aprobada** | Partidas breves, demostración no evaluable |
| D-009 | Tres modalidades de ejercicio | **Aprobada** | Variedad suficiente sin minijuegos adicionales |
| D-010 | Tres opciones por pregunta; pistas y reintentos ilimitados | **Aprobada** | Aprendizaje sin castigos |
| D-011 | Tabla 1 con `>=3/4`; tablas 2–10 con dos de tres rondas y siete factores | **Aprobada por Request #21** | Regla de juego, no certificación pedagógica |
| D-012 | Progreso local como línea base; evolución D-PIL-02/03 | **Actualizada** | Velocidad, privacidad y baja infraestructura |
| D-013 | Diseño infantil, alegre, limpio y de botones grandes | **Aprobada** | Claridad y facilidad de uso en todas las pantallas |
| D-014 | HTML/CSS/JS, hosting estático y PWA | **Aprobada como solución para MVP** | Una sola aplicación, sencilla y sin tiendas nativas |
| D-015 | Voz del navegador y fallback escrito | **Diseño de apoyo** | Evita servicios externos y tolera diferencias entre plataformas |
| D-016 | Animaciones/efectos breves, sin música elaborada | **Diseño de apoyo** | No distraer de la operación, reducir tamaño/alcance |
| D-017 | No añadir backend de juego, IA, anuncios, monedas, ranking o paneles | **Aprobada con excepción técnica V3-02** | Evitar ingeniería ajena al objetivo inicial. #43 permite únicamente un receptor Worker/D1 de escritura agregada, separado y apagado para datos reales; no modifica el juego ni autoriza su conexión |
| D-018 | Recursos versionados en `assets/` y ligados a issues | **Diseño de apoyo** | Permite que el agente use material reproducible; evita adjuntos temporales |
| D-019 | Aciertos iniciales inmutables después de errores | **Aprobada (precisión de D-011)** | No permitir avanzar por ensayo repetido sin demostrar reconocimiento inicial |
| D-020 | Sin identidad infantil ni métricas de jugador individual | **Aprobada con excepción agregada V3-03** | No recoger identidad ni presentar eventos como usuarios únicos o evidencia de aprendizaje. La transmisión autorizada contiene solo agregados diarios y no identifica persona, dispositivo o sesión; Cloudflare procesa metadatos de red descritos en `metrics/OPERATIONS.md` |
| D-021 | No exigir offline total ni notificaciones push | **Diseño de apoyo** | PWA no equivale a requisitos de caché avanzada o mensajería |
| D-022 | Modelo de negocio/comercialización | **Pendiente** | No asumir monetización, lanzamiento público ni SaaS |
| D-023 | Publicación independiente y URL pública Pilopia | **Sustituida por D-PIL-01** | Preservar configuración existente |
| D-024 | Framework de pruebas y empaquetado interno | **Pendiente para implementador** | La forma no debe introducir complejidad desproporcionada |
| D-025 | Evolución Mundo 1 y prácticas | **Sustituida parcialmente por D-PIL-05** | Solo issues autorizados; mundos adicionales no aprobados |

## Detalle de decisiones con riesgo de reinterpretación

### D-003 / D-008: modo mixto no significa varios juegos
La ronda aprobada contiene **un único recorrido**: ejemplo de grupos → dos ejercicios con objetos → un ejercicio de multiplicación → uno de selección de operación → resultado. La ronda clásica se conserva; #10 autoriza catálogo Mundo 1 y #12–19 prácticas opcionales.

### M01: catálogo y frontera de habilitación

Para #10, el catálogo local versionado es la fuente de IDs, niveles, factores y textos. La consulta de contenido habilitado es la frontera única para UI y publicación; Mundo 2 y actividades de #12/#13 no se habilitan por la mera presencia de metadatos.

### D-007 / D-011 / D-019: tabla no es dominio escolar
La tabla 1 usa `>=3/4`; las tablas 2–10 requieren dominio acumulado. Una corrección posterior no suma ese acierto. Aun si no obtiene el umbral, puede completar la ronda y repetir.

Los límites 2–5, factores 1–5 y umbral único 3/4 de v1.0 quedan conservados sólo como historia supersedida.

### D-004 / D-014: web y PWA
Se utiliza una web adaptable y la opción de agregar a la pantalla de inicio cuando el navegador lo admita. No se promete paridad perfecta de instalación en todos los dispositivos ni desarrollo de apps en tiendas.

### D-005 / D-015: voz
El requisito firme es **voz + texto**. La síntesis nativa es la decisión de diseño más económica. Si falla en un navegador, conservar texto y permitir jugar; no asumir que una voz descargada ni una API externa estén autorizadas.

### D-012 / D-020: privacidad y progreso
Línea base histórica: progreso local. Evolución vigente: identidad, sincronización voluntaria y métricas agregadas por D-PIL-02/03/04; no activar datos infantiles reales. Si se borran los datos del sitio, no hay restauración de progreso como parte del MVP.

**V3-01 (#42):** conserva en el mismo navegador historial educativo y agregados/deltas locales, sin identificadores persistentes ni transmisión; detalle de 90 días y límites definidos por su Change.

**V3-02 (#43):** excepción de arquitectura solo para un Worker/D1 separado, write-only, con ingestión apagada por defecto y pruebas sintéticas. El cliente no envía datos hasta que el alcance de métricas agregadas y el procesamiento de metadatos de red sean revisados y autorizados. UUID, CORS y `Origin` no autentican jugadores. La fuente es falsificable y no prueba niños únicos ni impacto causal. D1 conserva únicamente agregados; el proveedor puede procesar metadatos de red/logs.

**V3-03 (#44):** la publicación Pages usa artefacto allowlisted; la outbox está separada; CI del Worker corre local con datos sintéticos. Deploy y migraciones D1 productivos son manuales y protegidos. El informe mensual es manual y combina D1 de solo lectura con una exportación de Cloudflare del mismo periodo. El operador autorizó métricas agregadas y aceptó el rate limit aproximado del Worker (120 solicitudes/minuto por IP) como protección disponible en el plan Free, con riesgo de subregistro y sin WAF amplio ni billing. La activación secuencial se completó el 2026-11-22. La primera consulta real confirmó un lote con una ronda completa; una segunda ronda informada no apareció en D1, lo que es compatible con el subregistro aceptado pero no demuestra su causa. Ver [operación de métricas](../metrics/OPERATIONS.md).

### D-018: assets vs implementación
Los SVG y WAV son insumos aprobados para implementar. El rol de elaboración documental y multimedia es distinto del agente que construye la aplicación. No exigir regenerar recursos que ya existen sin motivo.

## Protocolo para cambiar una decisión
1. Enunciar el problema observado y la evidencia.
2. Identificar ID(s) afectados.
3. Comparar el beneficio con el costo de alcance, complejidad, experiencia infantil y privacidad.
4. Obtener aprobación de producto antes de modificar comportamiento comprometido.
5. Actualizar este registro y documentos relacionados.
6. Reflejar el cambio en issue(s) y artefactos OpenSpec.

**No convertir decisiones pendientes en requisitos silenciosos.**

## Documentos de soporte
[PRODUCT_VISION.md](PRODUCT_VISION.md) · [LEARNING_MODEL.md](LEARNING_MODEL.md) · [USER_EXPERIENCE.md](USER_EXPERIENCE.md) · [ARCHITECTURE.md](ARCHITECTURE.md) · [ROADMAP.md](ROADMAP.md).
### D-PIL-08 — continuidad local de sesiones (#17)

El checkpoint de una sesión es local, único y namespaced por invitado o perfil autorizado. `profileId: null` solo es válido para `guest`; el plan completo queda fuera de `state`, y la recuperación valida antes de clasificar interrupciones. La salida explícita es terminal y el refuerzo contextual no es evaluable. Esta decisión no habilita sincronización, API pública, tratamiento real de datos infantiles ni despliegue.

### D-PIL-09 — contrato único del frontend Angular (#288/#289)

La escena contiene solo su arte/contenido localizado, interacción específica, evaluación y señales. Un único motor y marco Angular gobierna fases, navegación, tiempos, audio, conteo, errores/aciertos y avance. Botones, textos/consignas, opciones de respuesta, controles de audio y retroalimentación son componentes Angular compartidos parametrizados por contenido/estado, con estilo, accesibilidad y comportamiento definidos una sola vez. Cada mundo consume esos mismos componentes; no se aceptan duplicaciones por mundo ni wrappers de DOM imperativo como solución final. La equivalencia con el legado vigente se demuestra mediante pruebas de arquitectura y UI real.
