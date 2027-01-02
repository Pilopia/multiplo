# Múltiplo — Arquitectura objetivo y restricciones técnicas

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. Frontend autónomo y API común sin cambios de infraestructura. Orquestador determinista, catálogo versionado, checkpoint y capas de accesorios; reutilizar módulos existentes, no agregar backend. AI-01–05.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Marco normativo vigente — Pilopia (2026-12-07)

La línea base implementada y el alcance aprobado para los próximos incrementos son conceptos distintos. Los issues de la organización [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues) son la fuente ejecutable; #1 y #2 están cerrados, #3 es el siguiente incremento, seguido por #4, #5, #10, #12–#20. #11 permanece disabled y no constituye dependencia. Las decisiones de esta sección y D-PIL-01 a D-PIL-07 de DECISIONS.md sustituyen las prohibiciones históricas incompatibles, exclusivamente para el issue autorizado. No requieren otra decisión humana por el mero hecho de ampliar el MVP. Las specs canónicas OpenSpec describen lo implementado; sus deltas se incorporan mediante cada Change, no anticipadamente.

- Múltiplo es un frontend autónomo en Pilopia/multiplo, con artefacto y publicación independientes. URL pública https://pilopia.com/multiplo/ resuelta por infraestructura existente; no presupone carpeta física, base path ni cambio de Pages, DNS, proxy o workflows. API común objetivo https://api.pilopia.com; un endpoint legado encontrado en el código es línea base, no nuevo destino autorizado ni requisito de migración fuera de #5. No intervenir en sitios históricos de silverman.pro.
- Juego invitado gratuito, local, sin cuenta obligatoria. #3 autoriza identidad Google de adulto, acceso infantil y selección de perfiles autorizados; #4 sincronización voluntaria del progreso y envío de evidencia autorizada; #5 métricas agregadas anónimas separadas, con corte controlado y sin doble contabilización. No crear backend propio ni panel familiar/escolar en Múltiplo.
- Desarrollo y QA autorizados con datos sintéticos y mocks locales. La activación de tratamiento real de datos infantiles requiere resolución jurídica y autorización operativa posterior; no es condición de Explore/Propose/Apply/Verify. No activar envíos reales nuevos por estos Changes. No navegar a sitios públicos ni realizar llamadas remotas en pruebas de Múltiplo; cualquier verificación independiente de la API pública requiere autorización y queda fuera de estos issues.
- Cuarta iteración aprobada: #10 Mundo 1 y niveles/objetivos extensibles, #12 agrupaciones, #13 minijuegos, #14 pistas, #15 retroalimentación, #16 generación determinista, #17 sesiones recuperables, #18 retos opcionales, #19 adaptación determinista, #20 footer. Se implementa incrementalmente, no todo en #3. Mantener cuatro preguntas evaluables y una demostración, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente correctos, repaso excluido, estrellas 0–4, desbloqueos no regresivos y sin tabla 11. Sin castigos ni IA en runtime.
- Los documentos y referencias de silverberdi/multiplo, Request #20/#21/#29/#32/#33/#42–#46 y restricciones originales del MVP son antecedentes de la línea base, no issues numerados del backlog actual. Las evidencias históricas no acreditan los incrementos pendientes. Conservarlas sin convertirlas en nuevos gates.

## Arquitectura objetivo incremental
Frontend estático HTML/CSS/JS/PWA; módulos existentes de juego, Fola, progresión, historial y outbox; cliente de API común inyectable para pruebas. Publicación independiente preservada (#1/#2); no migrar infraestructura. 
- #3: OAuth Google start/callback y auth infantil; bearer y CSRF en memoria, cookies host-only con credentials:include para sesión; csrf/refresh/revoke y listado autorizado de perfiles. Redirect público acordado https://pilopia.com/multiplo/ como valor de contrato, no montaje físico. Namespace invitado y UUID de perfil aislados; cancelar/ignorar respuestas tardías. No persistir credenciales, tokens o códigos. Sin sincronización en #3.
- #4: /api/v1/progress/{profileId}/multiplo, resumen versionado GET/PUT, events/import, sessions/resume/checkpoint; usar claves estables de evento, conservar conflictos y origen. No existe descarga íntegra de eventos, idempotencia contractual de POST sessions ni versión de PATCH checkpoint; no simularlas como reales.
- #5: POST /api/v1/analytics/multiplo/deltas con bearer invitado separado y credentials:omit, DTO v1, dedupe por batchId, cola acotada; no enviar identidad ni mezclar cookies de cuenta. Mantener configuración legado hasta su incremento de migración; no enviar lotes inciertos al nuevo receptor ni fallback automático. No modificar Worker/D1 ni desplegar.
- #10–19: catálogo local versionado, generador con semilla, estado/checkpoint aislado, motor de reglas determinista sin IA. No backend adicional, CMS, ni nuevos servicios de voz. Fola pregrabada con texto de respaldo.

## Registro de línea base e historial

Las secciones siguientes conservan contexto y evidencia anterior. Sus restricciones de alcance, numeración y decisiones pendientes se interpretan como históricas cuando estén expresamente sustituidas por el marco vigente; no son gates adicionales. Las invariantes no sustituidas siguen vigentes.
**Estado:** propuesta de arquitectura **para** el MVP, con evolución v1.2 documentada en Request #21. Cualquier cambio de tecnología significativo requiere registrar una decisión.

`progression.js` mantiene el estado local versionado con diez tablas, evidencia acotada a tres rondas, factores cubiertos y errores priorizables. `question-engine.js` es la única fuente de parejas dirigidas y distingue `actual`/`repaso`; `aprende.js` reutiliza `manzana.svg`. La persistencia sigue siendo defensiva y local.

### Inventario de consumidores Request #21

| Módulo | Consumidores directos | Contrato |
|---|---|---|
| `progression.js` | `question-engine.js`, `app.js`, pruebas v1.2 | tablas abiertas, dominio, migración y persistencia |
| `question-engine.js` | `app.js`, pruebas v1.2 | parejas dirigidas, modalidades y primer intento |
| `aprende.js` | `app.js`, `question-engine.js`, pruebas v1.2 | grupos, suma, producto y SVG |
| `app.js` | DOM de las cuatro vistas | navegación y render único |
| `star-guide.js` | `app.js`, pruebas Fola | audio opcional, cancelación y fallback textual |

Este inventario es la única ruta de Request #21; no se crea un motor paralelo.

## 1. Drivers
1. Lanzar un MVP jugable lo antes posible, sin construir infraestructura innecesaria.
2. Mantener una única experiencia web usable en celular, tablet y computador.
3. Soportar voz y texto, gráficos reutilizables y efectos simples.
4. No recopilar datos personales de un menor ni requerir cuentas.
5. Facilitar una implementación gradual desde issues GitHub con OpenSpec.
6. Mantener el sistema sencillo de probar, desplegar y mantener.

## 2. Arquitectura propuesta
```mermaid
flowchart LR
  U[Niño: toque o clic] --> UI[Interfaz web responsive]
  UI --> GAME[Lógica local de ronda y preguntas]
  GAME --> RULES[Reglas matemáticas y progreso]
  GAME --> ASSETS[SVG + sonidos locales]
  UI --> VOICE[API de voz del navegador]
  RULES --> STORE[LocalStorage del navegador]
  HOST[Hosting estático] --> UI
```

**Tecnologías acordadas como enfoque mínimo:** HTML + CSS + JavaScript, PWA cuando el navegador lo permita, locuciones Fola pregrabadas, `localStorage`, archivos SVG y WAV versionados, hosting estático. No usar framework pesado, backend propio, servidor de base de datos propio ni IA; autenticación opcional y consumo de API común autorizados por #3–5.

### Responsabilidades lógicas (no prescriben estructura de archivos)
| Responsabilidad | Qué debe hacer | Qué NO debe hacer |
|---|---|---|
| UI responsive | Mostrar vistas, controles y ayudas | Duplicar reglas matemáticas |
| Ronda | Coordinar aprendizaje + cuatro preguntas | Inventar niveles adicionales |
| Generador de preguntas | Elegir operaciones y distractores válidos | Generar más de una respuesta correcta |
| Progreso | Calcular dominio acumulado por tabla y factores distintos; tabla 1 usa `>=3/4` | Penalizar reintentos |
| Persistencia | Mantener niveles abiertos y preferencia de sonido | Enviar datos sin autorización ni fuera del contrato |
| Narrador | Sintetizar voz y manejar mute/replay | Impedir avanzar si falla voz |
| Activos visuales/sonoros | Reutilizar SVG y WAV del repositorio | Solicitar archivos de terceros en runtime |

Estas son divisiones conceptuales para claridad, no una autorización para introducir capas, patrones o abstracciones que ralenticen el MVP.

## 3. Datos y estado
Se necesita un conjunto **mínimo** de datos locales:
- `highestUnlockedLevel`: un entero entre 1 y 10 (o conjunto equivalente de niveles).
- `soundEnabled`: booleano.
- `recentMistakes`: lista opcional, limitada, de factores difíciles para priorizar rondas sin datos de identidad.
- `dataVersion`: opcional, si sirve para descartar datos corruptos o cambios de formato.

La línea base puede mantener ronda activa en memoria; #4 introduce checkpoint compatible con el contrato y #17 reanudación local completa. **Una respuesta equivocada y corregida no se vuelve acierto inicial**: el puntaje debe depender del primer intento guardado en el estado de la pregunta.

Ejemplo conceptual (NO es API ni esquema obligatorio):
```json
{
  "highestUnlockedLevel": 2,
  "soundEnabled": true,
  "recentMistakes": [{"level": 1, "factor": 4}]
}
```

Las escrituras locales deben fallar de modo no catastrófico: si el navegador bloquea almacenamiento, permitir jugar la ronda y advertir con lenguaje apto para adulto, sin romper el juego.

## 4. Contenido y recursos
- [ASSETS.md](ASSETS.md) registra mascota SVG en cuatro expresiones, manzana SVG y cuatro efectos WAV originales.
- Usar fuentes Nunito/Baloo 2 solo cuando su carga/licencia sea compatible. **Fallback obligatorio** con tipografía del sistema.
- Las preguntas se generan a partir de las tablas 1–10 y factores 1–10: **no** es necesario un CMS ni una API de contenido.
- El producto requiere una interfaz en español. Textos y frases deben permitir asociar cantidades mostradas con narración.
- Las instrucciones usan locuciones Fola pregrabadas versionadas en release independiente, con preparación estática verificada por SHA-256.

## 5. PWA y distribución
- `manifest` e iconos de instalación; validar en navegadores elegidos.
- Una PWA **no garantiza** instalación idéntica en iOS, Android y escritorio ni voz idéntica. El navegador normal debe seguir funcionando.
- El funcionamiento **totalmente offline**, actualizaciones automáticas avanzadas y notificaciones push no son requisitos comprometidos del MVP. Cualquier caché debe evitar servir versiones inconsistentes.
- Hospedaje estático compatible con HTTPS para instalación donde aplique. La publicación independiente y URL pública de Pilopia ya están decididas; conservar configuración.

## 6. Privacidad infantil por diseño
- No registrar nombre, edad exacta, escuela, correo, foto, ubicación ni identificador persistente del niño.
- No incluir publicidad, trackers ni SDK de analítica; métricas agregadas permitidas en #5 con activación separada.
- El progreso local es base; #4 permite sincronización voluntaria autorizada. La prueba con el niño se documenta sin información personal identificable.
- Si en el futuro se cambia la recolección de datos, exigir una nueva decisión y revisión de privacidad específica para menores.

## 7. Accesibilidad y degradación elegante
- Botones grandes y accesibles con teclado además de clic/toque cuando sea razonable.
- Contraste legible y estados expresados por texto/iconos, no solo color.
- Voz no disponible → texto. Sonido desactivado → texto. Webfont fallida → fuente del sistema. PWA no instalable → aplicación web.
- Reducir animaciones si el usuario tiene reducción de movimiento activada.
- Evitar efectos sonoros excesivos y superpuestos.

## 8. Riesgos técnicos y decisiones pendientes de implementación
| Asunto | Restricción tomada | Libertad del implementador |
|---|---|---|
| UI | Responsive web, sin framework pesado | Organización de archivos, CSS y componentes reutilizables mínimos |
| Sonido | Reutilizar WAV del repositorio, soportar mute | Modo de reproducción compatible |
| Voz | API del navegador, español y fallback de texto | Gestión de cola/cancelación compatible |
| Estado | localStorage, sincronización voluntaria #4 | Claves y serialización |
| PWA | Instalable donde sea soportada | Configuración técnica de manifest/caché |
| Pruebas | Validar reglas y flujo E2E en tres factores de forma | Herramienta ligera de pruebas |
| Hosting | Estático independiente existente con HTTPS | Preservar proveedor, pipeline y resolución de URL |

## Request #3 — frontera de identidad

La frontera de identidad permanece en `auth-api.js`, `auth-session.js`, `auth-context.js` y la superficie de Inicio: transporte inyectable, cookies mediante `credentials: include`, bearer/CSRF solo en memoria, perfiles UUID aislados y degradación a invitado. No añade backend propio, sincronización ni cambios de publicación.

## 9. Calidad y entrega
Todo cambio implementado debe:
- demostrar que el flujo completo puede ejecutarse, no solo renderizar un componente;
- comprobar matemáticamente respuestas y distractores;
- mantener la convención `a×b = a grupos de b` y el dominio acumulado v1.2;
- probar que el fallo de voz no bloquea el juego;
- respetar los requisitos del [modelo de aprendizaje](LEARNING_MODEL.md);
- evitar dependencias innecesarias para entregar el MVP.

No se necesita despliegue de producción para redactar y revisar los documentos de producto. Las acciones técnicas siguen a un cambio autorizado y especificado en OpenSpec.

## 10. Documento relacionado
[PRODUCT_VISION.md](PRODUCT_VISION.md) · [MVP.md](MVP.md) · [USER_EXPERIENCE.md](USER_EXPERIENCE.md) · [DECISIONS.md](DECISIONS.md) · [QUALITY_AND_VALIDATION.md](QUALITY_AND_VALIDATION.md).

## Contrato vigente de frontend Angular

La migración de Múltiplo usa un único marco y motor Angular. Cada mundo aporta únicamente contenido localizado, arte, interacción específica, evaluación y señales. Botones, consignas, opciones de respuesta, controles de audio, retroalimentación, navegación, tiempos, foco y avance son componentes compartidos parametrizados por contenido/estado; no se duplican por escena ni se reconstruyen con `innerHTML` o wrappers de DOM imperativo. Los tres mundos deben consumir las mismas clases de componentes y el mismo marco. Este contrato es permanente para iteraciones futuras y se verifica con pruebas de arquitectura y recorridos reales, no por la existencia de un archivo.

## V3-03 — publicación y métricas opcionales

El artefacto Pages se compone con allowlist en `dist/pages`; no se publica la raíz del repo. Los filtros de Pages contemplan solo archivos del frontend y assets. La outbox del navegador usa una IndexedDB propia, separada del historial/progreso; la transmisión autorizada está activa desde 2026-11-22 y no bloquea el juego. El Worker de #43/D1 tiene pipeline PR local aislado; deploy y migración productivos son workflows manuales separados con Environment protegido. La operación, interruptores y evidencia están en [metrics/OPERATIONS.md](../metrics/OPERATIONS.md). No hay endpoint público de lectura ni scheduler/report automático.
## Checkpoint local de sesiones (#17)

`js/session-recovery.js` implementa el orquestador versionado de las fases `warming`, `practice`, `reinforcement` y `closing`. Reutiliza `createCheckpointStore` y la clave única `multiplo_checkpoint_v1_<namespace>_<productId>`; el valor conserva `sessionId`, `profileId`, `plan` inmutable y `state` acotado a 16384 bytes. El plan de recuperación no se lee desde `multiplo_activity_plan_v1`, que permanece solo como compatibilidad del generador #16.

La carga valida contexto, versión, fase y tamaño antes de rehidratar. JSON inválido, `SecurityError` o cuota fallida degradan a memoria con aviso visible. El reloj inyectable mide únicamente tramos visibles y el cierre/salida usan identificadores estables. No hay endpoint, backend, servicio externo ni cambio de Pages.
