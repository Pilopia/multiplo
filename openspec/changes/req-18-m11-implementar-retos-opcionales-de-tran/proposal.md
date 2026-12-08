# Proposal

## Why

Entre niveles, Múltiplo ya dispone de agrupaciones, conteo, patrones, operaciones, generación reproducible y sesiones recuperables, pero no ofrece una práctica breve que conecte explícitamente el objetivo actual con el siguiente. El issue #18 añade ese puente como una invitación voluntaria, sin convertirlo en evaluación, requisito de desbloqueo ni fuente adicional de presión.

## What Changes

- Añadir un reto opcional de transición que pueda ofrecerse al jugador próximo a avanzar o después de cerrar una sesión, y que pueda omitirse, abandonarse, reintentarse o retomarse sin sanción.
- Componer en cada reto actividades ya disponibles de agrupación, conteo por intervalos, patrones y cálculo de operaciones, limitadas a conceptos y tablas habilitados para el jugador y sin repetición mecánica innecesaria.
- Generar el plan del reto de forma determinista y reproducible, conservando semilla, versión, objetivo y estado de sesión necesarios para recuperar el reto localmente.
- Mostrar, cuando exista, una demostración guiada y contextual del siguiente objetivo, sin marcarlo como dominado y sin desbloquearlo por completar el reto.
- Mantener la evidencia del reto separada de la evidencia de dominio: no cambiar estrellas, conteos de rondas, primer intento, repaso, factores, desbloqueos ni progreso existente.
- Mantener la frontera de Mundo 1: no crear nuevos mundos, no ofrecer tabla 11 y no imponer tiempo, bloqueo ni requisito de juego.
- Reutilizar HTML/CSS/JS, activos locales, guía Fola y texto de respaldo; audio, almacenamiento y navegación seguirán degradando sin bloquear el juego.
- Incorporar escenarios Gherkin en español, trazabilidad y pruebas unitarias y de navegador local para oferta/omisión, determinismo, demostración, recuperación, aislamiento, errores repetidos, tabla 10, fallback y responsive.
- Actualizar los documentos normativos afectados y registrar comandos y resultados reales durante Apply/Verify, sin cambiar publicación, infraestructura, API, workflows, otros repositorios ni sitios históricos.

## Capabilities

### New Capabilities

- `optional-transition-challenges`: retos voluntarios entre niveles con plan reproducible, demostración contextual del siguiente objetivo, recuperación local y aislamiento completo de ronda, dominio, estrellas y desbloqueos.

### Modified Capabilities

<!-- Las capacidades existentes se consumen mediante sus contratos vigentes; esta delta no modifica sus requisitos canónicos. -->

## Impact

- **Producto/UI:** entrada opcional desde el cierre o estado de avance, superficie breve del reto, demostración contextual, acciones de omitir/reintentar/salir/retomar y estados accesibles responsive.
- **Lógica:** nuevo coordinador/modelo de reto que compone los motores existentes y mantiene un registro separado de la evidencia de transición.
- **Persistencia:** extensión local y defensiva del checkpoint de sesión únicamente para el reto; no se altera el formato ni el significado del progreso, estrellas o historial de dominio existente.
- **Recursos:** reutilización de la representación de agrupaciones, objetivos del catálogo, generador determinista, Fola/texto y activos SVG/WAV versionados; sin dependencias nuevas, backend, IA ni servicios externos.
- **Pruebas y documentación:** tests unitarios y E2E con Chromium local, validación de fallback y límites, trazabilidad de cada escenario del Request #18 y actualización de UX/modelo/decisiones/trazabilidad en el mismo Change cuando Apply confirme el comportamiento.
- **Infraestructura:** ningún cambio en Pages, DNS, proxy, base path, workflows, API, despliegue o repositorios externos.
