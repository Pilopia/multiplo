# Proposal

## Why

La continuidad local existente recupera el ciclo y el plan, pero no garantiza que una aventura interactiva vuelva al mismo intento, ayuda, feedback de resolución o estado parcial confirmado. Una recarga durante una agrupación puede obligar al niño a repetir acciones o perder trabajo; H-PERSIST-01 y H-PERSIST-02 hacen necesario cerrar esta brecha ahora, después de #147 y #148.

## What Changes

- Extender el checkpoint local versionado para incluir identidad estable de ciclo, actividad y ejercicio, plan, posición, intentos, ayudas usadas, feedback de resolución y datos parciales confirmados.
- Guardar automáticamente después de cada interacción relevante de la mecánica y transición confirmada, sin añadir un botón `Guardar` ni convertirlo en una acción infantil.
- Recuperar el último estado confirmado al recargar o volver al recorrido infantil, evitando duplicar intentos, resultados o feedback.
- Mantener un indicador de continuidad para que el recorrido pueda decidir si la actividad se puede continuar o si debe iniciar una nueva.
- Aislar snapshots de invitado y perfiles autorizados por namespace; descartar respuestas tardías de un contexto anterior.
- Aceptar snapshots antiguos compatibles mediante migración conservadora, preservando campos desconocidos y progreso válido sin borrarlo.
- Mantener la persistencia exclusivamente local en este Change; no añadir sincronización, endpoint, cola remota, infraestructura ni superficie adulta.
- Añadir una prueba negativa que reproduzca la pérdida o mezcla previa y pruebas positivas unitarias y E2E desde la entrada infantil normal.

## Capabilities

### New Capabilities

### Modified Capabilities

- `automatic-progress-checkpointing`: ampliar el contrato de checkpoint para recuperación de intento y ejercicio parcial, guardado por interacción, compatibilidad de snapshots antiguos y continuidad aislada.
- `session-recovery-orchestration`: hacer que la reanudación de la aventura rehidrate el estado parcial confirmado de una actividad interactiva y su posibilidad de continuación.
- `interactive-grouping-practice`: conservar y reanudar la identidad, selección/agrupación parcial, intento, ayuda y feedback de una agrupación sin duplicar resultados.

## Impact

- Afecta el orquestador de aventura, el store/controlador de checkpoints y las mecánicas interactivas que ya producen intentos, ayudas y feedback.
- Afecta pruebas unitarias de persistencia/migración y una prueba E2E local de Chromium/Puppeteer con recarga real desde la entrada infantil.
- No cambia APIs remotas, contratos de sincronización, Pages, DNS, workflows ni despliegues. La validación usa almacenamiento/mocks locales, datos sintéticos y red externa bloqueada.
