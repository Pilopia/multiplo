# Proposal

## Estado del Change

La planificación está completa y la implementación permanece pendiente de la fase Apply. La existencia de este artefacto no acredita código, pruebas ni despliegue; las tareas solo se marcarán cuando exista evidencia local real de su ejecución.

## Why

Múltiplo ya conserva evidencia educativa local, genera actividades reproducibles y ofrece apoyos separados de la evaluación, pero todavía no dispone de una decisión única que conecte esa evidencia con la siguiente práctica. M12 incorpora un motor conservador y determinista para variar práctica, apoyo y representación sin etiquetar capacidades, declarar dominio ni alterar el progreso histórico.

## What Changes

- Añadir un motor local de adaptación con decisión reproducible a partir de historial o snapshot de evidencia, versión, configuración y semilla.
- Versionar los modos `greater_support`, `standard` y `greater_challenge`, sus frecuencias y umbrales de prueba, manteniendo `standard` como modo base o fallback cuando la evidencia local sea insuficiente; la ausencia de recomendación externa no impedirá que la evidencia local seleccione soporte o desafío.
- Consumir únicamente evidencia local disponible —primer intento, errores consecutivos, ayudas, autonomía, transferencia, retención y actividad— sin usar velocidad aislada, inventar eventos ni inferir transferencia o retención ausentes.
- Seleccionar práctica, apoyo y variedad, incluyendo representación alternativa y ejercicio equivalente tras dos errores consecutivos, sin cambiar preguntas presentadas, puntaje histórico, estrellas, dominio ni desbloqueos.
- Registrar la decisión y un motivo técnico no identificable de forma compatible con la evidencia local, sin backend, dashboard, cuenta, plan escolar o servicio externo.
- Mantener el juego invitado, la experiencia HTML/CSS/JavaScript, accesibilidad, voz Fola con texto de respaldo, degradación ante fallos de audio/almacenamiento y la progresión existente de tablas 1–10.
- Cubrir localmente los casos de historial insuficiente, recomendación ausente, dos errores, ayuda, repaso, empate determinista, cambio de perfil, rechazo de refuerzo y tabla 10, además de los regresivos de evaluación y desbloqueos.

## Capabilities

### New Capabilities

- `deterministic-adaptive-practice`: decide de forma local, versionada y reproducible el modo, apoyo, representación y variante de práctica a partir de evidencia disponible, manteniendo separadas adaptación, evaluación y progresión.

### Modified Capabilities

- Ninguna. La nueva capacidad consume los contratos existentes de `deterministic-activity-generation`, `learning-history-local-metrics`, `contextual-feedback-strategy`, `session-recovery-orchestration` y `level-progression-local-persistence` sin reemplazar sus requisitos ni eliminar sus escenarios.

## Impact

- Código de motor de planificación/adaptación, configuración versionada y registro local de decisiones; integración con el generador determinista, historial local, sesiones y flujo de refuerzo.
- Pruebas unitarias deterministas y pruebas de navegador local con datos sintéticos; no se añaden llamadas de red, dependencias de audio, framework pesado, backend ni cambios de infraestructura o despliegue.
- La API pública, Pages, DNS, proxy, base path, workflows, sitios históricos y otros repositorios quedan fuera del alcance. Los parámetros pedagógicos iniciales se marcan como pendientes de evaluación escolar y no se presentan como eficacia validada.
