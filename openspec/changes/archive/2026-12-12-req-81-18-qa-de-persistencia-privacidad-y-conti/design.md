# Design

## Context

El Request #81 valida contratos locales ya existentes después de integrar el predecesor #80. El diseño parte de los almacenes, namespaces, migradores, trazas y harnesses actuales; no introduce un segundo formato de checkpoint, un almacén paralelo, telemetría nueva ni transporte remoto. La motivación y el alcance están en `proposal.md`; este documento define cómo hacer la validación observable.

## Goals / Non-Goals

**Goals:**

- Construir una matriz determinista que cubra interrupción antes y después de cada transición de `warming`, `practice` y `closing`, recarga, recuperación repetida y cierre idempotente.
- Preparar fixtures sintéticos para historial clásico, invitado con preferencias/recompensas y dos perfiles aislados, incluyendo migración y reset solo donde ya exista contrato.
- Capturar snapshots comparables de checkpoint, historial, recompensas, preferencias y registros de instrumentación antes/después de cada operación.
- Ejecutar pruebas unitarias y E2E locales con semillas fijas, mocks y red externa bloqueada; usar el ejecutor Chromium configurado para el comportamiento observable del navegador.
- Producir evidencia auditable: comandos, commit/candidato, semillas, resultados, artefactos de traza y bloqueos concretos.

**Non-Goals:**

- No cambiar la semántica del motor, introducir cuentas, nuevos perfiles, backend, API, telemetría, recursos editoriales, infraestructura o despliegue.
- No obtener el TSV editorial ni MP3 durante QA, recontar el inventario, sintetizar/transcribir audio ni convertir esta QA en auditoría editorial.
- No ejecutar el issue #56 completo, reabrir #53/#11 ni validar incrementos posteriores; la dependencia de #80 es un prerrequisito verificable.
- No tratar resultados sintéticos como certificación pedagógica ni activar tratamiento de datos infantiles reales.

## Decisions

1. **Una matriz de escenarios sobre contratos existentes.** Cada escenario del delta se mapeará a una prueba o fixture identificable y a una aserción observable. Esto evita probar solo funciones internas. Se descarta crear una suite paralela de contratos porque duplicaría la autoridad de OpenSpec.

2. **Fixtures serializables y semillas fijas.** Los fixtures representan fases, perfiles, historial, preferencias, recompensas e instrumentación con datos sintéticos. La misma entrada debe producir la misma decisión y snapshot. Se descarta usar datos capturados de usuarios o aleatoriedad no controlada.

3. **Interrupción inyectada en puntos seguros del flujo.** La prueba simulará recarga/cierre entre persistencia y renderizado, y antes/después de cada transición, sin alterar el código de producción salvo un defecto concreto demostrado. Se descarta depender de pausas manuales o de dispositivos físicos para una comprobación reproducible.

4. **Comparación por categorías y procedencia.** La evidencia pedagógica, historial clásico, recompensas y cosmética se comparan por namespace/categoría/ID y no por un contador agregado. Así se detectan duplicaciones y mezclas aunque los totales coincidan. Se descarta inferir privacidad desde ausencia de UI.

5. **Privacidad por inspección negativa y red bloqueada.** La prueba inspeccionará payloads/registros de la instrumentación existente y fallará ante campos de voz, PII, datos infantiles reales o evidencia privada ajena; la red externa permanecerá bloqueada. No se añadirá instrumentación para demostrar que no existe.

6. **Correcciones limitadas al defecto probado.** Si una comprobación falla, se documentará el caso mínimo y solo se corregirá el defecto concreto dentro de este Change, conservando migraciones, namespaces e historial. Una expansión contractual requiere `openspec update`, no una decisión implícita en Apply.

## Risks / Trade-offs

- [El predecesor #80 no está integrado] → bloquear la ejecución y registrar el bloqueo, sin presentar resultados parciales como evidencia del Request #81.
- [La prueba de privacidad puede omitir un writer no inventariado] → censar writers y consumers existentes antes de ejecutar y revisar todos los registros/payloads producidos por las fixtures.
- [Recarga simulada no reproduce todos los navegadores] → cubrir el navegador Chromium configurado y dejar comprobaciones físicas o de dispositivos como seguimiento posterior, sin bloquear la automatización reproducible.
- [El almacenamiento local falla o cambia entre ejecuciones] → usar un perfil limpio por caso, snapshot inicial y evidencia explícita de degradación a memoria; no limpiar datos de otros perfiles.
- [Audio local ausente] → exigir texto equivalente y continuidad del juego; no descargar ni fabricar un recurso de reemplazo.

## Migration Plan

No hay migración de producción ni despliegue. En Apply se incorporarán únicamente pruebas/fixtures y, si corresponde, la corrección mínima de un defecto demostrado. En Verify se ejecutará el conjunto con red bloqueada, se conservarán resultados y se repetirá la matriz después de cualquier corrección. El rollback es retirar el cambio de pruebas/corrección mediante el PR sin tocar datos locales de usuarios ni migraciones ya aplicadas.

## Open Questions

No quedan preguntas abiertas que cambien el contrato o el desglose: el predecesor, los recursos locales, las semillas y los comandos concretos se comprobarán en Apply/Verify y cualquier ausencia se registrará como bloqueo.
