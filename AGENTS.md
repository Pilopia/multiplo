# Instrucciones para agentes — Múltiplo

## Norma vigente — AI-2026-12-08 (prevalencia por incremento)
[Contrato de aventura integrada](docs/ADVENTURE_EXPERIENCE.md) es el alcance aprobado para los nuevos issues A01–A06. Para nuevos issues A01–A06 leer docs/ADVENTURE_EXPERIENCE.md antes de Explore. No elevar contradicción histórica ya resuelta; no implementar incrementos futuros ni tocar infraestructura. PR obligatorio y Gherkin integral.
Las secciones de 2026-12-07 y demás registros inferiores son antecedentes para estos incrementos; no son vetos ni backlog vigente. Mantener invariantes no sustituidas, invitado, perfiles aislados, autorización de sincronización y datos sintéticos. URL pública https://pilopia.com/multiplo/ resuelta externamente, aplicación independiente; no cambiar Pages, DNS, proxy, base path, workflows ni sitios históricos. API común https://api.pilopia.com según contrato vigente. No desplegar.


## Marco normativo vigente — Pilopia (2026-12-07)

La línea base implementada y el alcance aprobado para los próximos incrementos son conceptos distintos. Los issues de la organización [Pilopia/multiplo](https://github.com/Pilopia/multiplo/issues) son la fuente ejecutable; #1 y #2 están cerrados, #3 es el siguiente incremento, seguido por #4, #5, #10, #12–#20. #11 permanece disabled y no constituye dependencia. Las decisiones de esta sección y D-PIL-01 a D-PIL-07 de DECISIONS.md sustituyen las prohibiciones históricas incompatibles, exclusivamente para el issue autorizado. No requieren otra decisión humana por el mero hecho de ampliar el MVP. Las specs canónicas OpenSpec describen lo implementado; sus deltas se incorporan mediante cada Change, no anticipadamente.

- Múltiplo es un frontend autónomo en Pilopia/multiplo, con artefacto y publicación independientes. URL pública https://pilopia.com/multiplo/ resuelta por infraestructura existente; no presupone carpeta física, base path ni cambio de Pages, DNS, proxy o workflows. API común objetivo https://api.pilopia.com; un endpoint legado encontrado en el código es línea base, no nuevo destino autorizado ni requisito de migración fuera de #5. No intervenir en sitios históricos de silverman.pro.
- Juego invitado gratuito, local, sin cuenta obligatoria. #3 autoriza identidad Google de adulto, acceso infantil y selección de perfiles autorizados; #4 sincronización voluntaria del progreso y envío de evidencia autorizada; #5 métricas agregadas anónimas separadas, con corte controlado y sin doble contabilización. No crear backend propio ni panel familiar/escolar en Múltiplo.
- Desarrollo y QA autorizados con datos sintéticos y mocks locales. Para pruebas E2E reales en staging (`e2e-staging` contra `http://192.168.0.194:8101` y `http://192.168.0.194:8104`), existen cuentas sintéticas persistentes de familia (`staging_familia`) y colegio (`staging_colegio`) documentadas en [cuentas sintéticas de staging](docs/staging-test-accounts.md), cuyas credenciales están en los GitHub Secrets `MULTIPLO_STAGING_FAMILY_USER`, `MULTIPLO_STAGING_FAMILY_PASS`, `MULTIPLO_STAGING_SCHOOL_USER` y `MULTIPLO_STAGING_SCHOOL_PASS` (nunca en texto plano en el repo). La activación de tratamiento real de datos infantiles requiere resolución jurídica y autorización operativa posterior; no es condición de Explore/Propose/Apply/Verify. No activar envíos reales nuevos por estos Changes. No navegar a sitios públicos ni realizar llamadas remotas en pruebas de Múltiplo; cualquier verificación independiente de la API pública requiere autorización y queda fuera de estos issues.
- Cuarta iteración aprobada: #10 Mundo 1 y niveles/objetivos extensibles, #12 agrupaciones, #13 minijuegos, #14 pistas, #15 retroalimentación, #16 generación determinista, #17 sesiones recuperables, #18 retos opcionales, #19 adaptación determinista, #20 footer. Se implementa incrementalmente, no todo en #3. Mantener cuatro preguntas evaluables y una demostración, tabla 1 >=3/4, tablas 2–10 dos de últimas tres rondas calificadas y siete factores b distintos inicialmente correctos, repaso excluido, estrellas 0–4, desbloqueos no regresivos y sin tabla 11. Sin castigos ni IA en runtime.
- Los documentos y referencias de silverberdi/multiplo, Request #20/#21/#29/#32/#33/#42–#46 y restricciones originales del MVP son antecedentes de la línea base, no issues numerados del backlog actual. Las evidencias históricas no acreditan los incrementos pendientes. Conservarlas sin convertirlas en nuevos gates.

## Precedencia y ejecución
Leer docs/DECISIONS.md (D-PIL-01–07), docs/ROADMAP.md y cuerpo vigente del issue antes de Explore. Si una exclusión histórica se opone al incremento expresamente autorizado, aplicar la decisión vigente y el issue sin pedir nueva aprobación. Solo elevar una contradicción real no resuelta que afecte seguridad, contrato o alcance; no pedir autorización para decisiones ya aprobadas. Mantener OpenSpec nativo, un Change por issue, Gherkin, PR y QA local; no modificar mini me. El #3 no requiere que #4/#5 o portal familiar existan. No modificar specs canónicas hasta que su delta se incorpore mediante el workflow. 

## Registro de línea base e historial

Las secciones siguientes conservan contexto y evidencia anterior. Sus restricciones de alcance, numeración y decisiones pendientes se interpretan como históricas cuando estén expresamente sustituidas por el marco vigente; no son gates adicionales. Las invariantes no sustituidas siguen vigentes.
**Proyecto:** `silverberdi/multiplo` · **Estado:** juego v1.2 implementado; consulta el código y Changes OpenSpec archivados para el comportamiento vigente.

## Antes de modificar algo
1. Leer [guía de transferencia OpenSpec](docs/OPENSPEC_HANDOFF.md).
2. Leer [visión](docs/PRODUCT_VISION.md), [MVP](docs/MVP.md), [aprendizaje](docs/LEARNING_MODEL.md), [UX](docs/USER_EXPERIENCE.md), [decisiones](docs/DECISIONS.md) y [arquitectura](docs/ARCHITECTURE.md).
3. Identificar el Issue GitHub y Change OpenSpec autorizados, sus dependencias y recursos en [ASSETS](docs/ASSETS.md). No tratar issues `disabled` ni dependencias futuras como autorización.
4. Utilizar **OpenSpec nativo** para proponer/especificar cambios autorizados. No improvisar un proceso paralelo ni tratar specs de producto como código ya construido.

## Autoridad y límites
- Priorizar comprensión de un niño de seis años, exactitud matemática y experiencia breve.
- No introducir funciones, datos personales, cuentas, transmisión/telemetría o frameworks pesados fuera del Change autorizado. #42 conserva historial local; #43/#44 añaden un receptor agregado separado y operación protegida. La transmisión agregada de #44 fue autorizada y está activa en producción desde 2026-11-22; cualquier cambio de activación requiere los gates de privacidad y autorización operativa explícita.
- No afirmar que una versión está probada, desplegada o terminada sin evidencia.
- Reutilizar primero los SVG/WAV versionados, sin depender del historial de chat.
- Si hay contradicción genuina no resuelta por D-PIL-01–07 o el issue vigente, exponerla. Las exclusiones históricas explícitamente sustituidas no requieren decisión adicional.

## Entrega
- Criterios Gherkin Given/When/Then para cada comportamiento nuevo.
- Pruebas proporcionales al producto, en especial generador de ejercicios, 3/4, voz/fallback y responsive.
- Trazabilidad del trabajo a issues y [matriz de requisitos](docs/TRACEABILITY.md).
- Actualizar artefactos de OpenSpec según el flujo de la versión instalada, reflejando comportamiento realmente implementado.
- Pages debe publicar solo `dist/pages` desde su allowlist. Cambios de Worker, SQL, docs o tests no deben disparar el deploy Pages.
- Probar Worker/D1 solo localmente con Wrangler `--local` y datos sintéticos; no añadir credenciales ni usar `--remote` en validaciones de PR.

La tarea autorizada actual es la única fuente de alcance de implementación; sigue el workflow nativo OpenSpec instalado.

## Evidencia específica de Request #3

La UI de identidad debe conservar el juego invitado, mostrar el enlace exacto de familias, exigir selección explícita de un perfil adulto y exponer estados 401/403/423/429/red sin reintentos agresivos. Las validaciones son locales y sintéticas; no se activa tratamiento real ni se hacen llamadas públicas.
