# Múltiplo — Intención de negocio y visión de producto

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. La promesa de producto pasa a aventura continua, no cuestionario ni catálogo. AI-01–06 son alcance aprobado pendiente, no evidencia de implementación.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Marco normativo vigente — Pilopia (2026-12-07)

La línea base implementada y el alcance aprobado para los próximos incrementos son conceptos distintos. Los issues de la organización [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues) son la fuente ejecutable; #1 y #2 están cerrados, #3 es el siguiente incremento, seguido por #4, #5, #10, #12–#20. #11 permanece disabled y no constituye dependencia. Las decisiones de esta sección y D-PIL-01 a D-PIL-07 de DECISIONS.md sustituyen las prohibiciones históricas incompatibles, exclusivamente para el issue autorizado. No requieren otra decisión humana por el mero hecho de ampliar el MVP. Las specs canónicas OpenSpec describen lo implementado; sus deltas se incorporan mediante cada Change, no anticipadamente.

- Múltiplo es un frontend autónomo en Pilopia/multiplo, con artefacto y publicación independientes. URL pública https://pilopia.com/multiplo/ resuelta por infraestructura existente; no presupone carpeta física, base path ni cambio de Pages, DNS, proxy o workflows. API común objetivo https://api.pilopia.com; un endpoint legado encontrado en el código es línea base, no nuevo destino autorizado ni requisito de migración fuera de #5. No intervenir en sitios históricos de silverman.pro.
- Juego invitado gratuito, local, sin cuenta obligatoria. #3 autoriza identidad Google de adulto, acceso infantil y selección de perfiles autorizados; #4 sincronización voluntaria del progreso y envío de evidencia autorizada; #5 métricas agregadas anónimas separadas, con corte controlado y sin doble contabilización. No crear backend propio ni panel familiar/escolar en Múltiplo.
- Desarrollo y QA autorizados con datos sintéticos y mocks locales. La activación de tratamiento real de datos infantiles requiere resolución jurídica y autorización operativa posterior; no es condición de Explore/Propose/Apply/Verify. No activar envíos reales nuevos por estos Changes. No navegar a sitios públicos ni realizar llamadas remotas en pruebas de Múltiplo; cualquier verificación independiente de la API pública requiere autorización y queda fuera de estos issues.
- Cuarta iteración aprobada: #10 Mundo 1 y niveles/objetivos extensibles, #12 agrupaciones, #13 minijuegos, #14 pistas, #15 retroalimentación, #16 generación determinista, #17 sesiones recuperables, #18 retos opcionales, #19 adaptación determinista, #20 footer. Se implementa incrementalmente, no todo en #3. Mantener cuatro preguntas evaluables y una demostración, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente correctos, repaso excluido, estrellas 0–4, desbloqueos no regresivos y sin tabla 11. Sin castigos ni IA en runtime.
- Los documentos y referencias de silverberdi/multiplo, Request #20/#21/#29/#32/#33/#42–#46 y restricciones originales del MVP son antecedentes de la línea base, no issues numerados del backlog actual. Las evidencias históricas no acreditan los incrementos pendientes. Conservarlas sin convertirlas en nuevos gates.

## Visión de producto aprobada
Múltiplo integra el catálogo gratuito de Pilopia para niños. Comprender multiplicación sigue siendo la meta, con práctica voluntaria, ayuda adaptada, reintentos y recompensas sin presión. Adultos pueden iniciar sesión y seleccionar perfiles autorizados; niños pueden usar credenciales propias autorizadas o jugar como invitados. La continuidad entre dispositivos es voluntaria y se limita a capacidades del contrato de API; no se promete restaurar todo el historial remoto. Los datos pedagógicos identificables se separan de métricas globales anónimas. La finalidad escolar colaborativa queda reservada a #11 deshabilitado. No se aprueba publicidad, monetización dentro del juego, ranking, chat ni interacción abierta con desconocidos. El apoyo institucional del #20 se dirige a adultos y no interrumpe el juego.

En el incremento #4, un adulto puede elegir respaldo voluntario de resumen, eventos y checkpoint para un perfil autorizado. Esta capacidad no elimina el modo invitado, no requiere conectividad para jugar y no convierte los agregados locales en eventos inventados; el API común se prueba con transporte local simulado.

## Registro de línea base e historial

Las secciones siguientes conservan contexto y evidencia anterior. Sus restricciones de alcance, numeración y decisiones pendientes se interpretan como históricas cuando estén expresamente sustituidas por el marco vigente; no son gates adicionales. Las invariantes no sustituidas siguen vigentes.
**Versión:** MVP v1.2 · **Estado:** intención y alcance aprobados para el primer producto; los resultados de aprendizaje aún no han sido validados con el niño.

## 1. ¿Por qué existe?
Múltiplo nace para ayudar a un niño de seis años a **descubrir qué significa multiplicar**, antes de exigirle memorizar tablas. La necesidad no es ofrecer un curso completo ni evaluar como un examen: es disponer de una experiencia breve, atractiva y autónoma, que convierta una idea abstracta (multiplicar) en grupos visibles de objetos.

### Problema por resolver
Las multiplicaciones expresadas solo como símbolos (`3 × 2`) pueden carecer de significado para un niño que todavía aprende a contar y leer. El producto debe tender un puente comprensible entre:
1. contar objetos;
2. reconocer grupos iguales;
3. sumar cantidades repetidas;
4. entender una multiplicación;
5. practicarla gradualmente.

Este es un **supuesto pedagógico de diseño**, no una afirmación de eficacia ya demostrada.

## 2. Para quién
- **Usuario primario:** niño de aproximadamente 6 años que está iniciándose en multiplicación, con experiencia y lectura todavía en desarrollo.
- **Acompañante:** adulto responsable que facilita el primer acceso, observa la experiencia y puede ayudar si es necesario.
- **No es objetivo del MVP:** maestros, grupos escolares, administración institucional, perfiles de múltiples niños.

El éxito de la interfaz se mide desde las capacidades del niño, no desde la comodidad del desarrollador o del adulto.

## 3. Propuesta de valor
> «Aprendo a multiplicar jugando con una estrella que me muestra, me habla y me deja volver a intentar».

Atributos irrenunciables:
- **Comprensión:** los grupos iguales anteceden a la memorización de resultados.
- **Autonomía:** voz + texto corto; controles táctiles obvios; ayuda inmediata.
- **Seguridad emocional:** sin castigos, cronómetros, vergüenza ni clasificación competitiva.
- **Repetición agradable:** sesiones cortas, variedad de preguntas, pistas y estrellas.
- **Disponibilidad:** navegador web en celular, tablet y computador, sin registro.

## 4. Objetivo de negocio del MVP
El resultado buscado no es monetización ni escala. Es **validar que un niño real puede iniciar una ronda, relacionar grupos con una multiplicación y querer volver a jugar** con ayuda mínima. La decisión de un modelo comercial, distribución pública o futuras audiencias **no está tomada**; no se debe inventar como requisito.

### Hipótesis a comprobar
H1. La demostración de grupos y sumas ayuda al niño a interpretar operaciones de una tabla inicial.
H2. La voz en español junto con el texto permite jugar con mínima asistencia de lectura adulta.
H3. Las actividades breves y la estrella como guía favorecen terminar la ronda y repetir.
H4. Pistas sin penalización permiten continuar tras equivocarse sin frustración excesiva.

### Señales observables (sin analítica en línea)
- Inicia desde la pantalla principal tras una explicación breve del adulto.
- Completa una ronda de cinco actividades con **ayuda mínima**.
- Puede explicar, señalar o contar correctamente los grupos de al menos un ejemplo.
- Comprende que puede solicitar ayuda y repetir.
- Muestra interés espontáneo en jugar otra ronda.
- La experiencia funciona de manera usable en al menos un teléfono, una tablet y un computador.

**Importante:** una única sesión no demuestra dominio de las tablas ni eficacia educativa. Los hallazgos sirven para decidir si iterar el juego, no para afirmar resultados académicos.

## 5. Producto mínimo acordado
Tablas 1–10 en secuencia, con factores 1–10. Cada ronda tiene una demostración guiada, cuatro preguntas y un repaso intercalado cuando corresponde. La tabla 1 usa `>=3/4`; las tablas posteriores se desbloquean por dominio acumulado. La estrella presenta instrucciones con voz y texto, ofrece ayuda y celebra; el progreso se almacena localmente. La línea base inicial no incluía cuentas; la evolución autoriza identidad opcional y API común. No hay backend propio, IA, anuncios ni pagos en el juego.

M01 expresa esa estructura en un catálogo local versionado: Mundo 1 y sus niveles tienen IDs independientes del copy, mientras que los objetivos futuros permanecen descriptivos hasta sus Changes autorizados. Los mundos no habilitados no forman parte de la experiencia del niño ni del artefacto publicable.

### Práctica opcional de Mundo 1 (#13)

La práctica voluntaria amplía la comprensión de sumas repetidas, conteo por intervalos y patrones aritméticos sin convertirlos en evaluación. Las actividades son locales, breves y deterministas: presentan un solo hueco, tres alternativas y una explicación textual equivalente a la guía de voz. Los reintentos y la evidencia del primer intento permanecen separados de la ronda clásica, las estrellas, el dominio y los desbloqueos; no se incorporan servicios, datos nuevos ni capacidades de los Changes #14–#19.

Fuente de comportamiento detallado: [Contrato del MVP](MVP.md). La experiencia exacta está en [USER_EXPERIENCE.md](USER_EXPERIENCE.md) y la pedagogía en [LEARNING_MODEL.md](LEARNING_MODEL.md).

## 6. Límites de la visión
**No confundir**:
- «Aprende jugando» no significa llenar el MVP de minijuegos.
- «Instalable» significa PWA donde esté disponible, no apps nativas.
- El progreso local permanece; #4 añade sincronización voluntaria dentro del contrato disponible.
- «Voz» significa locuciones Fola pregrabadas con texto de respaldo; no exige servicios de voz externos.
- «Personalización» no es necesaria para que la primera experiencia sea valiosa.

## 7. Criterio para añadir funcionalidad
Una idea nueva solo entra en el MVP si:
1. elimina un bloqueo para jugar o comprender una ronda;
2. no contradice un acuerdo explícito;
3. no requiere una plataforma que el MVP no necesita;
4. tiene criterios verificables y justificación de valor.

Si no, registrarla como posible evolución en [ROADMAP.md](ROADMAP.md) sin comprometer fecha ni desarrollo.

## 8. Riesgos de producto
| Riesgo | Señal temprana | Respuesta razonable |
|---|---|---|
| Niño no entiende multiplicación | Acumula aciertos por ensayo y error sin reconocer grupos | Mejorar explicación/pista, no sumar más tablas |
| Lectura o voz insuficientes | Requiere ayuda constante para navegar | Frases más cortas y mejorar repetición de voz |
| Exceso de estímulos | Atiende más a efectos que a los grupos | Reducir animaciones y sonidos |
| Pocas operaciones repetidas | Se aburre antes de terminar | Variar preguntas y reforzar errores sin crear modos extra |
| Dispositivo o navegador | Voz o instalación falla | Texto siempre disponible; PWA solo cuando soporte exista |
| Datos de menores | Tentación de recopilar interacciones | Aplicar identidad opcional autorizada, minimizar datos y separar métricas anónimas; no activar tratamiento infantil real sin autorización |

## Request #3 — identidad opcional

La identidad es voluntaria: invitado conserva el juego local, el adulto puede continuar con Google y elegir explícitamente un perfil autorizado, y el acceso infantil/recovery usa los contratos del issue con secretos efímeros. Esta entrega no activa tratamiento real de datos infantiles ni añade panel familiar.

## Request #5 — separación de métricas técnicas

Las métricas anónimas de Múltiplo son agregados técnicos mínimos para una eventual operación autorizada. No son telemetría infantil identificable, no contienen nombres, edades, perfiles, sesión, dispositivo, IP ni usuarios únicos, y permanecen apagadas por defecto. La implementación local se verifica con datos sintéticos y mocks; no constituye activación productiva, corte operativo ni aprobación jurídica.

## 9. Gobierno del alcance
- **Intención y comportamiento:** documentos en `docs/`.
- **Decisiones duraderas:** [DECISIONS.md](DECISIONS.md).
- **Entrega ejecutable:** issues vigentes de [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues), gestionados mediante OpenSpec.
- **Validación con usuario:** [QUALITY_AND_VALIDATION.md](QUALITY_AND_VALIDATION.md).

Cualquier discrepancia entre una implementación propuesta y esta intención se resuelve documentando la decisión de producto; no por suposición del agente.
