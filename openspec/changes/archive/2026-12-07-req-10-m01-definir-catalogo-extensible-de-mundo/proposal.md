# Proposal

## Why

Múltiplo necesita una fuente local, versionada y extensible que describa Mundo 1, sus diez niveles y sus objetivos sin depender de textos dispersos ni anticipar actividades de incrementos posteriores. M01 formaliza ese contrato ahora para que la presentación de niveles pueda crecer sin alterar la progresión, las reglas matemáticas, el modo invitado ni la publicación autónoma.

## What Changes

- Definir un catálogo local y versionado con identificadores estables separados de los textos visuales.
- Representar exclusivamente Mundo 1, con niveles 1–10, factores `b` del 1 al 10 y la convención `a × b = a` grupos de `b`.
- Registrar como metadatos los objetivos de agrupaciones, sumas repetidas, conteo, conteo por intervalos, patrones y series, sin implementar actividades de #12 ni #13.
- Permitir que el esquema cargue mundos futuros no habilitados como datos de prueba, pero filtrarlos de la oferta, publicación y UI; Mundo 1 permanece sin cambios.
- Conectar la presentación de Home y niveles con el catálogo y los controles existentes, conservando Fola, texto de respaldo, recursos locales y el juego invitado.
- Preservar la progresión local, la migración idempotente, las tablas desbloqueadas, la repetición y las reglas no regresivas de tabla 1 y tablas 2–10.
- Mantener la ronda de demostración más cuatro preguntas, el repaso de tablas 2–10, las estrellas 0–4 y la ausencia de tabla 11.
- Documentar en los artefactos de implementación la trazabilidad a issue #10, decisiones vigentes, pruebas unitarias y comprobaciones de navegador local; no modificar infraestructura, API, backend, dependencias pesadas ni servicios externos.

## Capabilities

### New Capabilities

- `world-catalog`: Catálogo local y versionado de mundos, niveles, factores y objetivos de Mundo 1, con filtrado explícito de contenido no habilitado.

### Modified Capabilities

- `level-progression-local-persistence`: La progresión y migración consumen la definición catalogada de Mundo 1 sin perder desbloqueos, historial ni reglas acumuladas.
- `question-round-engine`: La ronda obtiene sus niveles y operaciones del catálogo de Mundo 1, manteniendo la demostración, cuatro preguntas, repaso y evaluación vigente.

## Impact

- Afecta el modelo local de catálogo, la configuración de niveles, la integración de `js/progression.js` y la presentación de Home/niveles.
- Requiere conservar compatibilidad con las claves de progreso local existentes y migrarlas de forma idempotente.
- No añade endpoints, persistencia remota, cuentas, telemetría, actividades pedagógicas nuevas, framework, audio ni dependencia externa.
- La validación será local y sintética: pruebas unitarias del catálogo/progresión y pruebas de navegador local para la UI, con mocks donde corresponda y sin visitar URLs públicas.
