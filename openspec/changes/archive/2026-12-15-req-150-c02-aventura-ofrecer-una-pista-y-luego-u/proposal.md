# Proposal

## Why

Las actividades obligatorias de Aventura ya conservan el ejercicio ante errores, pero C02 necesita convertir la dificultad reiterada en una elección pedagógica clara: primero una pista voluntaria y, si el niño vuelve a fallar después de usarla, una representación más fácil del mismo objetivo. Esto responde a H-PED-02, H-PED-03 y H-UX-03 y evita que la ayuda se confunda con castigo, descenso de nivel o dominio autónomo.

## What Changes

- Tras dos errores consecutivos del mismo ejercicio obligatorio, mostrar una oferta voluntaria de pista que apoye el razonamiento sin revelar directamente la respuesta ni cambiar el objetivo.
- Registrar que la pista fue usada y conservar el primer intento, el ejercicio, la recompensa previa y los desbloqueos.
- Si el niño usa la pista y vuelve a fallar el mismo ejercicio, ofrecer una alternativa más fácil del mismo objetivo, también de forma voluntaria y sin penalización.
- Mantener el nivel, las estrellas y la recompensa previa; no añadir cronómetro, castigo, reintentos agresivos ni cambio regresivo de desbloqueos.
- Reiniciar el contador de errores al cambiar de ejercicio y evitar que un acierto asistido se contabilice como dominio autónomo.
- Añadir regresión negativa contra el comportamiento previo y prueba positiva de navegador desde la entrada normal de Aventura, con capturas o clip y red externa bloqueada.
- Preparar soporte opcional de `MULTIPLO_STAGING_URL` para la ejecución posterior al merge, sin ejecutar staging LAN antes de PR1 ni modificar infraestructura.

## Capabilities

### New Capabilities

Ninguna. El comportamiento pertenece a capacidades de Aventura y adaptación ya existentes.

### Modified Capabilities

- `adventure-continuous-orchestration`: cambia la respuesta observable de una actividad obligatoria ante dos errores consecutivos, el uso de pista, el fallo posterior y el cambio de ejercicio.
- `deterministic-adaptive-practice`: precisa el disparador único de dos errores, la oferta secuencial pista → representación más fácil y la separación de evidencia asistida y autónoma.
- `pedagogical-adventure-qa`: añade la regresión negativa, el recorrido positivo real en navegador y la evidencia visual requerida para C02.
- `star-guide-voice-text`: incorpora textos equivalentes para pista voluntaria y cambio de estrategia, manteniendo audio opcional y fallback textual.

## Impact

El delta afecta al motor local de estado y adaptación de actividades obligatorias, al registro local de evidencia, a los textos/estados visibles de Aventura y a las pruebas unitarias y E2E existentes. Depende de los contratos entregados por #147, #148 y #144; no requiere API, backend, datos infantiles reales, nuevas métricas, despliegue, cambios de Pages/DNS/workflows ni recursos de audio nuevos. La verificación será local con datos sintéticos, Chromium/Puppeteer y red externa bloqueada; el E2E podrá parametrizarse para `MULTIPLO_STAGING_URL` para CI posterior a PR1.
