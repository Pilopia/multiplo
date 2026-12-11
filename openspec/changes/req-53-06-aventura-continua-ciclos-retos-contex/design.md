# Design

## Context

La línea base es una PWA estática con motores locales de catálogo, generación determinista, progresión, historial, feedback y recuperación. El contrato AI-02 autoriza que #53 sea el incremento que integra la ruta infantil; #51/#52 son sus predecesores funcionales y #54–#61 quedan fuera. La propuesta define el porqué y el delta; esta decisión describe la composición técnica sin alterar publicación ni API.

## Goals / Non-Goals

**Goals:**

- Componer un ciclo de tres fases sobre los motores locales existentes y mantener una única fuente de verdad para selección, evidencia y checkpoint.
- Hacer reproducible el plan a partir de entradas explícitas y observable la razón de cada selección y adaptación.
- Migrar la ruta infantil desde la ronda fija a la aventura, preservando historias, desbloqueos, semántica matemática, invitado y perfiles aislados.
- Entregar una superficie accesible y localizable con fallback textual de audio y pruebas de navegador ejecutables por el executor configurado.

**Non-Goals:**

- No producir ni importar MP3, abrir endpoints, crear backend, cambiar API, sincronización, telemetría, Pages, workflows, DNS, base path o despliegues.
- No implementar la voz transversal de #54, recompensas/vestuario de #55, importación/preflight #60 ni certificación QA #61; solo se consumen contratos y recursos existentes.
- No afirmar eficacia educativa, dominio escolar, tratamiento real de datos infantiles ni validación física como resultado del Change.

## Decisions

### 1. Orquestador de ciclo como capa de composición

El ciclo se modelará como un plan inmutable de actividades y transiciones, con estado activo separado del renderizado. Cada actividad recibirá fase, objetivo, semilla, versión e historial; el orquestador invocará los generadores existentes y registrará razones, no duplicará sus reglas matemáticas.

**Alternativa descartada:** conservar la ronda fija y añadir pantallas de calentamiento/retos alrededor. No satisface la sustitución autorizada de AI-02 y mantendría cuatro preguntas y umbrales incompatibles como ruta primaria.

### 2. Selección pura y adaptación como funciones deterministas

La selección y la decisión de apoyo serán funciones puras sobre configuración, evidencia, historial y semilla. Un desempate estable por ID evitará dependencia del orden accidental del catálogo. La adaptación producirá una decisión explicable —otra representación, menor dificultad, descanso o grado siguiente— sin inferir capacidad por tiempo o ausencia de respuesta.

**Alternativa descartada:** heurísticas aleatorias o IA en runtime. Romperían reproducibilidad, privacidad y la prohibición de IA en el juego.

### 3. Evidencia separada de recompensas e historial legado

La evidencia de objetivo/factor usará un contrato nuevo y versionado, con primer intento, ayuda, representación y fecha local. El historial clásico y las estrellas se leerán/migrarán conservando procedencia, pero no se convertirán automáticamente en dominio. El umbral de avance será una consulta sobre oportunidades autónomas recientes, dos formatos y dos ciclos.

**Alternativa descartada:** reutilizar el contador clásico 3/4, siete factores o estrellas como proxy. Es precisamente la regla que AI-02 sustituye y produciría falsos dominios.

### 4. Checkpoint v2 idempotente por transición confirmada

Se reutilizará el mismo almacén y namespace de #51, sin crear un segundo formato ni una segunda clave de checkpoint. El sobre evolucionará de `version: 1` a `version: 2`: conservará `namespace`, `profileId`, `productId`, `sessionId`/`cycleId` y `terminal`, almacenará el plan inmutable completo en `checkpoint.plan` fuera de `state`, y permitirá un plan de aventura de 5–13 actividades distribuido entre `warming`, `practice` y `closing`, con 1–3, 3–7 y 1–3 actividades respectivamente. `state` conservará solo el estado operativo acotado y permanecerá bajo 16384 bytes.

La lectura aceptará v1, validará su contexto y migrará de forma pura y repetible su plan de cuatro actividades y fases históricas al sobre v2, sin inventar resultados ni borrar historial. El v1 de cuatro actividades será una excepción de compatibilidad de solo lectura, no un plan de aventura v2 válido: `state.phase='reinforcement'` se mapeará a `practice`, conservando `activityIndex`, intentos y marcadores. Un v1 que no pueda mapearse de forma segura se rechazará como incompatible y permitirá iniciar una nueva sesión. Las escrituras nuevas serán v2; la recuperación validará versión, perfil, producto, plan y límites antes de reanudar.

**Alternativa descartada:** reconstruir la aventura solo desde la pantalla actual. Perdería semilla, historial, fase y marcadores, y podría duplicar evidencia después de recargar.

### 5. Catálogo español y audio existente por IDs

El plan referenciará claves de texto del catálogo español existente y `audio_id` canónicos; el reproductor existente ofrecerá texto equivalente si falla. Los cambios de #53 no crean una capa de internacionalización, no añaden locales ni recursos de audio. La cobertura trilingüe pertenece a #61 y queda fuera de este Change.

**Alternativa descartada:** incrustar frases o rutas MP3 en cada plantilla. Duplica contenido, impide cambiar locale y confunde responsabilidades de #54/#60.

## Risks / Trade-offs

- [Riesgo] La línea base contiene consumidores de la ronda fija y pruebas de supuestos históricos → [Mitigación] inventariar callers en Apply, introducir la ruta de aventura detrás del contrato de ciclo, sustituir consumidores de la ruta infantil y ejecutar regresiones después de retirar cada ruta obsoleta.
- [Riesgo] Un catálogo pequeño puede no ofrecer variedad suficiente → [Mitigación] aplicar fallback determinista documentado y permitir repetición solo cuando no exista alternativa, marcándola como refuerzo o limitación de variedad.
- [Riesgo] Storage corrupto/cuota puede impedir continuidad duradera → [Mitigación] validación defensiva, memoria durante la sesión y aviso honesto; nunca modificar progreso válido de otra clave.
- [Riesgo] Recursos de audio o traducciones incompletos → [Mitigación] texto equivalente, reporte específico por URL/ID/locale/error y pruebas de cobertura; no bloquear la lógica ni reclamar auditoría del lote.
- [Riesgo] La adaptación puede confundirse con certificación pedagógica → [Mitigación] nombres y datos limitados a evidencia local, separación explícita de estrellas y dominio, y prohibición de afirmaciones escolares.

## Migration Plan

1. En Apply, mapear writers/callers de la ronda fija, progresión, historial, checkpoint, retos y localización; confirmar que el repositorio y worktree son los autorizados.
2. Añadir el contrato de plan/evidencia y adaptadores a los motores existentes, con migración repetible de historial y desbloqueos que nunca retire datos.
3. Conectar la ruta `Jugar/Continuar`, retirar de la ruta infantil las pantallas/menús suplantados dentro de este Change y conservar compatibilidad técnica solo donde sea necesario para historial o regresión.
4. Ejecutar pruebas unitarias, integración y E2E locales con red bloqueada; repetir E2E después de cada retiro. Registrar semillas, trazas, capturas locales y comandos reales.
5. El rollback será local y reversible mediante el candidato Git/OpenSpec; no requiere migración remota ni despliegue. Cualquier cambio de contrato se resolverá mediante OpenSpec update, no por parche implícito.

## Open Questions

- Ninguna decisión de alcance queda abierta. Los valores concretos de configuración dentro de los rangos aprobados pueden ajustarse durante Apply mediante pruebas y trazas sin cambiar este contrato.
