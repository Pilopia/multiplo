# Tasks

## 1. Inventario y contrato del catálogo

- [x] 1.1 Inventariar motores, plantillas, writers, callers, rutas infantiles y activos existentes de agrupaciones, sumas, series, patrones, multiplicación y memoria; verificar el inventario contra `proposal.md`, las specs delta y los módulos reales sin modificar código.
- [x] 1.2 Definir el esquema local versionado de familia, objetivo, fase, grado, plantilla, parámetros, mecánica, validador, pistas, feedback, texto y audio ID; verificar que cada registro tenga IDs estables y que las seis familias estén cubiertas.
- [x] 1.3 Registrar instancias válidas por plantilla/grado, enumerar exhaustivamente los dominios pequeños y justificar sus límites; verificar el mínimo de diez instancias cuando el dominio lo permita.

## 2. Generación y validación deterministas

- [x] 2.1 Extender el generador local existente para aceptar catálogo, versión, semilla, objetivo y snapshot declarado; verificar que entradas idénticas produzcan actividades, opciones, orden y representación idénticos sin `Math.random` ni reloj.
- [x] 2.2 Implementar validadores por familia para igualdad/orientación, sumas y equivalencias, pasos y rangos de series, reglas únicas de patrones, `a×b` dirigido y asociaciones; verificar rechazo de negativos, ambigüedad, tabla 11 y distractores inválidos.
- [x] 2.3 Implementar selección acotada de grados, fases, plantillas y mecánicas sin repetir una instancia exacta dentro de la ronda o plan existente; verificar variación con semillas distintas y conservación de la separación actual/repaso de la ronda clásica. La no repetición entre ciclos queda fuera de este Change y corresponde a #53.
- [x] 2.4 Añadir pruebas unitarias de propiedades y semillas para todas las familias, incluyendo bordes de tablas 1–10, pasos, huecos, arreglos desiguales, dominios pequeños y al menos diez instancias cuando corresponda; verificar tres alternativas solo en plantillas de selección, un hueco solo en plantillas de hueco y solución única/regeneración determinista/feedback textual en las demás mecánicas con `npm run test:unit` o el subconjunto declarado documentado.

## 3. Integración de mecánicas y accesibilidad

- [x] 3.1 Integrar agrupaciones, redistribución y arreglos con controles de añadir/quitar, arrastre opcional y alternativa seleccionable/teclado; verificar que total correcto con grupos desiguales u orientación incorrecta no se acepte.
- [x] 3.2 Integrar sumas repetidas, series/conteo, patrones y multiplicación con ordenar, construir, conectar, seleccionar y alternar; verificar feedback textual y solución única para cada plantilla, sin exigir tres alternativas o un hueco a las mecánicas que no los usan.
- [x] 3.3 Integrar memoria/asociación con revelar tarjetas y conectar equivalencias; verificar que error de velocidad o memoria no se registre como error matemático.
- [x] 3.4 Añadir ayudas progresivas, reintento sin castigo, criterio de finalización y alternativa accesible por plantilla; verificar operación equivalente con ratón, toque y teclado sin cronómetro, color/sonido obligatorio, voz, STT o micrófono.
- [x] 3.5 Integrar las actividades en Mundo 1 mediante los controles existentes, sin selector de mundos futuros; verificar que jugador invitado puede entrar y que la ronda clásica conserva demostración, cuatro preguntas, tres opciones y sus reglas de progresión.

## 4. Contenido local y audio diferido

- [x] 4.1 Usar `docs/FOLA_ADVENTURE_CATALOG.json` como fuente única de producción/QA (`language: "es"`, texto en `clips[].text`), generar desde ella el recurso textual runtime publicado bajo `js/` o `assets/` y enlazarlo a las actividades; verificar que cada texto requerido no esté vacío, que no haya duplicación manual ni claves inventadas fuera de las pantallas autorizadas y que no se añada una capa de i18n.
- [x] 4.2 Enlazar únicamente keys/audio IDs canónicos a las actividades y reutilizar el reproductor/fallback existente; verificar que fallo puntual reporte `language`, ID y error específico, mantenga texto y no produzca ni regenere audio.
- [x] 4.3 Verificar que fallo de almacenamiento local mantiene la actividad en memoria y que el acceso fallido al catálogo local se trata como degradación de contenido; verificar que no haya llamadas públicas ni preflight de lote en este Change.

## 5. Migración y retiro seguro

- [x] 5.1 Migrar callers de las rutas infantiles independientes a los contratos del catálogo y conservar activos/motores útiles; verificar con búsqueda de referencias que cada ruta retirada tiene sustituto y no callers activos.
- [x] 5.2 Retirar solo las rutas infantiles demostradas como sustituidas y actualizar trazabilidad a Request #52/AI-03; verificar que no se modifican Pages, workflows, APIs, infraestructura ni otros repositorios.
- [x] 5.3 Reejecutar pruebas unitarias e integración después del retiro y verificar que no cambian progreso, estrellas, factores, desbloqueos ni evidencia de la ronda clásica.

## 6. QA local y evidencia de entrega

- [x] 6.1 Añadir pruebas de integración para catálogo, validadores, fallback, aislamiento de práctica, textos locales y regresiones; verificar con `npm run test` o registrar el comando/subconjunto equivalente y sus resultados reales.
- [x] 6.2 Añadir E2E de navegador para flujo invitado, cada familia representativa, teclado/toque/clic, foco, responsive y fallback; verificar que el executor configurado ejecute `npm run test:e2e` o las pruebas declaradas pertinentes con evidencia observable.
- [x] 6.3 Ejecutar validación OpenSpec estricta del Change y corregir cualquier requisito sin escenario, delta incompleto o artefacto incoherente; verificar `openspec validate req-52-05-generadores-de-actividades-y-mecanica --strict`.
- [x] 6.4 Documentar comandos, resultados, limitaciones, pruebas no ejecutadas, trazabilidad y necesidad de PR; verificar que la entrega no afirme despliegue, producción de audio, QA público ni tratamiento real de datos infantiles.
