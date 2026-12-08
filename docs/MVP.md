# Múltiplo — Contrato funcional MVP v1.2

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. Contrato objetivo AI-01–05: sustituir ronda fija, umbrales históricos, práctica aislada y estrellas por ronda en A03; preservar datos y semántica matemática. A01 cambia guardado, A02 habilita contenido, A04 voz, A05 recompensas.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Marco normativo vigente — Pilopia (2026-12-07)

La línea base implementada y el alcance aprobado para los próximos incrementos son conceptos distintos. Los issues de la organización [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues) son la fuente ejecutable; #1 y #2 están cerrados, #3 es el siguiente incremento, seguido por #4, #5, #10, #12–#20. #11 permanece disabled y no constituye dependencia. Las decisiones de esta sección y D-PIL-01 a D-PIL-07 de DECISIONS.md sustituyen las prohibiciones históricas incompatibles, exclusivamente para el issue autorizado. No requieren otra decisión humana por el mero hecho de ampliar el MVP. Las specs canónicas OpenSpec describen lo implementado; sus deltas se incorporan mediante cada Change, no anticipadamente.

- Múltiplo es un frontend autónomo en Pilopia/multiplo, con artefacto y publicación independientes. URL pública https://pilopia.com/multiplo/ resuelta por infraestructura existente; no presupone carpeta física, base path ni cambio de Pages, DNS, proxy o workflows. API común objetivo https://api.pilopia.com; un endpoint legado encontrado en el código es línea base, no nuevo destino autorizado ni requisito de migración fuera de #5. No intervenir en sitios históricos de silverman.pro.
- Juego invitado gratuito, local, sin cuenta obligatoria. #3 autoriza identidad Google de adulto, acceso infantil y selección de perfiles autorizados; #4 sincronización voluntaria del progreso y envío de evidencia autorizada; #5 métricas agregadas anónimas separadas, con corte controlado y sin doble contabilización. No crear backend propio ni panel familiar/escolar en Múltiplo.
- Desarrollo y QA autorizados con datos sintéticos y mocks locales. La activación de tratamiento real de datos infantiles requiere resolución jurídica y autorización operativa posterior; no es condición de Explore/Propose/Apply/Verify. No activar envíos reales nuevos por estos Changes. No navegar a sitios públicos ni realizar llamadas remotas en pruebas de Múltiplo; cualquier verificación independiente de la API pública requiere autorización y queda fuera de estos issues.
- Cuarta iteración aprobada: #10 Mundo 1 y niveles/objetivos extensibles, #12 agrupaciones, #13 minijuegos, #14 pistas, #15 retroalimentación, #16 generación determinista, #17 sesiones recuperables, #18 retos opcionales, #19 adaptación determinista, #20 footer. Se implementa incrementalmente, no todo en #3. Mantener cuatro preguntas evaluables y una demostración, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente correctos, repaso excluido, estrellas 0–4, desbloqueos no regresivos y sin tabla 11. Sin castigos ni IA en runtime.
- Los documentos y referencias de silverberdi/multiplo, Request #20/#21/#29/#32/#33/#42–#46 y restricciones originales del MVP son antecedentes de la línea base, no issues numerados del backlog actual. Las evidencias históricas no acreditan los incrementos pendientes. Conservarlas sin convertirlas en nuevos gates.

## Contrato de evolución funcional aprobado
#3: acceso opcional, perfiles aislados, recuperación infantil, cierre y recarga de sesión; juego invitado disponible sin API. #4: importación local voluntaria, persistencia local, colas idempotentes, reconciliación de resumen versionado y recuperación de checkpoint; no inventar descarga de eventos ni idempotencia de creación de sesiones. #5: agregar métricas anónimas con identificador de lote estable, destino único y activación separada. #10–19: Mundo 1, práctica opcional, ayudas progresivas, refuerzo, semillas, checkpoints, retos y adaptación conforme a cada issue; actividades adicionales no sustituyen la ronda evaluable ni alteran estrellas/desbloqueo. #20: footer institucional fuera de la partida. Los requisitos de cada issue son incrementos aprobados, no exclusiones del contrato futuro.

### Detalle técnico del #4
La sincronización es siempre opt-in: el namespace invitado permanece local y cada perfil UUID tiene claves separadas. El cliente usa `https://api.pilopia.com` solo mediante transporte inyectable, valida privacidad/límites antes de encolar y conserva el origen ante fallos o importaciones parciales. QA usa únicamente fixtures sintéticos y mocks locales.

## Registro de línea base e historial

Las secciones siguientes conservan contexto y evidencia anterior. Sus restricciones de alcance, numeración y decisiones pendientes se interpretan como históricas cuando estén expresamente sustituidas por el marco vigente; no son gates adicionales. Las invariantes no sustituidas siguen vigentes.

> Request #21 sustituye los límites históricos 2–5 por tablas 1–10 y factores 1–10 en la implementación v1.2; se conservan grupos iguales, primer intento, reintentos sin castigo, voz/texto y persistencia local.

**Estado:** línea base v1.2 implementada; evolución Pilopia aprobada y pendiente por issue. **Público:** niño de 6 años. **Propósito:** comprender multiplicaciones mediante grupos y suma repetida, con una experiencia divertida y autónoma.

## Reglas de producto
- Web responsive en español para celular, tablet y computador; control por toque/clic, sin cronómetro.
- Mascota estrella amarilla; guía mediante voz y texto breve, felicitaciones y pistas. Acciones de repetir audio y silenciar. El texto funciona incluso si la voz no está disponible.
- Diez tablas secuenciales, del 1 al 10, con factores 1–10. Inicialmente solo la tabla 1 está disponible; las siguientes se habilitan por dominio acumulado.
- Convención matemática: `a × b` = **a grupos de b objetos**. Ejemplo: `3 × 2` es `2+2+2=6`.
- Una ronda dura aproximadamente 3–5 minutos: una demostración visual no evaluable + cuatro preguntas.
- Preguntas 2 y 3: contar grupos y elegir resultado. Pregunta 4: resolver multiplicación sin objetos inicialmente (pista visual disponible). Pregunta 5: encontrar cuál de tres multiplicaciones da el total; opciones pertenecen a la tabla actual y solo una puede ser correcta.
- Cada pregunta ofrece exactamente tres respuestas distintas, una correcta. Todas deben ser matemáticamente válidas; dos son distractores. Evitar la repetición inmediata de operaciones y variar rondas; priorizar en sesiones siguientes las operaciones falladas.
- Si falla, se invita a intentar otra vez y se ofrecen grupos de objetos. Reintentos ilimitados y sin sanciones. Contabilizar una pregunta como acierto inicial **solo si la primera respuesta es correcta**.
- Cada acierto inicial otorga una estrella, máximo 4. La tabla 1 usa `>=3/4`; las tablas 2–10 requieren dos de las últimas tres rondas calificadas y siete factores `b` distintos acertados inicialmente. El repaso no cuenta para dominio. La tabla 10 sigue siendo rejugable y nunca aparece la tabla 11.
- Pantallas mínimas: Inicio / niveles, Aprende, Juego y Fin de ronda. Feedback de aciertos/errores dentro de Juego, no en una pantalla adicional.
- Guardar niveles desbloqueados, progreso mínimo y sonido habilitado/deshabilitado en `localStorage`; con sincronización voluntaria autorizada en #4; sin prometer recuperación de datos locales borrados.

## Voz, accesibilidad y aspectos técnicos
- Locuciones Fola pregrabadas en español: empezar después del gesto inicial del usuario, evitar voces simultáneas, permitir repetir/silenciar, fallback a instrucciones escritas.
- Tipografía legible, números grandes, blancos táctiles amplios, contrastes suficientes y sin dependencia exclusiva de color.
- PWA instalable cuando lo admita el dispositivo/navegador. Hosting estático; HTML, CSS y JavaScript. Sin backend propio, IA, pagos ni anuncios; identidad opcional #3, sincronización #4 y métricas agregadas #5 según alcance.
- Recursos multimedia y su vinculación con los issues: ver [ASSETS.md](ASSETS.md).

## Aceptación funcional global (Given/When/Then)
**Given** un primer acceso al juego **When** el niño pulsa Jugar **Then** se abre el nivel 1 y puede escucharse o leerse la instrucción.

**Given** el ejemplo de aprendizaje **When** se presenta `3 × 2` **Then** aparecen tres grupos de dos, `2+2+2=6` y `3×2=6`.

**Given** una pregunta con tres alternativas **When** el niño elige una errónea **Then** recibe ayuda y puede reintentar sin perder avance; no suma acierto de primer intento.

**Given** tabla 1 y 3 aciertos de primer intento de 4 preguntas **When** termina la ronda **Then** se desbloquea el siguiente nivel y el cambio se conserva al reabrir el mismo navegador.

**Given** que no existe voz disponible **When** se inicia el juego **Then** el texto permite completar la ronda.

**Given** un celular, una tablet o un computador **When** se juega la ronda **Then** todos los controles son accesibles mediante toque/clic y no hay desbordamientos horizontales.

## Historia supersedida
El contrato v1.0 limitaba el MVP a tablas 2–5, factores 1–5 y un umbral único 3/4. Request #21 sustituyó explícitamente esos límites; no son reglas vigentes.

## Exclusiones
Clasificaciones, monedas, mundos adicionales, backend propio, IA, aplicaciones nativas y paneles administrativos. Cuentas opcionales, sincronización, Mundo 1 y minijuegos se autorizan únicamente en sus incrementos.

## Request #5 — métricas anónimas agregadas

La aplicación contiene una capacidad técnica separada para derivar lotes agregados por fecha UTC, tabla y par dirigido. Está deshabilitada por defecto y, cuando exista una autorización operativa posterior, usa una sesión efímera y el contrato común de `https://api.pilopia.com`; no mezcla cuenta, perfil, progreso ni historial exportable. El receptor legado `/api/metrics` se conserva únicamente como rollback aislado. Este texto no afirma activación productiva, corte de datos ni aprobación jurídica, y no autoriza tratamiento real de datos infantiles.

## M01 — catálogo de Mundo 1

El Change `req-10-m01-definir-catalogo-extensible-de-mundo` mantiene una fuente local versionada (`js/world-catalog.js`) con IDs estables, diez niveles y los objetivos pedagógicos como metadatos. Solo `world-1` está habilitado: un mundo futuro puede existir en fixtures, pero queda fuera de UI y publicación. Los objetivos se activan únicamente mediante sus Changes autorizados; #12 y #13 añaden prácticas opcionales aisladas de la ronda.

## Request #13 — minijuegos opcionales locales

Mundo 1 ofrece tres prácticas voluntarias: completar sumas repetidas, completar conteos por intervalos y completar patrones aritméticos. Cada actividad tiene un único hueco, tres alternativas y una solución reproducible dentro de 1–100. La evidencia del primer intento usa `multiplo_optional_practice_v1`, tolera almacenamiento local ausente o corrupto y no modifica `multiplo_progression_v1`, estrellas, dominio, desbloqueos ni las cuatro preguntas evaluables. Se reutilizan la guía Fola, su texto visible y los assets existentes; no se añaden audio, backend, sincronización ni adaptación automática.

## Request #3 — identidad opcional

El juego invitado sigue siendo la entrada predeterminada y conserva su progreso local. La superficie opcional permite Google para adultos, credencial infantil y recuperación con token entregado fuera de Múltiplo; el adulto debe elegir explícitamente un único perfil autorizado. La identidad no habilita tratamiento real de datos infantiles ni crea un panel familiar dentro del juego.

**Validación con el niño:** poder iniciar y terminar una ronda con mínima asistencia, asociar grupos con la multiplicación y mostrar disposición a repetir.
