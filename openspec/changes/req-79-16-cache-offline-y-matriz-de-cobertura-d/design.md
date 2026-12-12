# Design

## Context

El reproductor actual recibe un resolver local estricto por `audio_id` y locale y ya devuelve fallback textual. El importador genera manifiestos deterministas con `catalog_version`, hash, bytes, duración, estado y diagnósticos; el contrato editorial mantiene eventos text-only y manifiestos separados por locale. Este Change agrega continuidad offline y un cruce de cobertura sin modificar esos límites ni convertir fixtures en evidencia real.

## Goals / Non-Goals

**Goals:**

- Introducir un adaptador de almacenamiento de audio versionado, inyectable para pruebas y capaz de usar almacenamiento local del navegador cuando esté disponible.
- Resolver hit/miss offline, cuota, invalidación selectiva y recuperación con resultados controlados para que el reproductor conserve su contrato de una sola voz y fallback textual.
- Construir una matriz pura y determinista desde el catálogo de eventos reales y los manifiestos locales de los tres locales, con diagnósticos trazables.
- Mantener una frontera clara entre inventario aprobado, cobertura de eventos, texto UI y audio.

**Non-Goals:**

- Descargar o precachear el lote completo, acceder a Drive/TSV remoto desde runtime o pruebas, producir/transcribir audio o usar TTS/STT.
- Añadir service worker, backend, endpoint, sincronización, telemetría, base de datos, credenciales o cambios de Pages/DNS/workflows.
- Certificar cobertura completa, recontar 1.923 MP3 o implementar eventos de fases posteriores.

## Decisions

1. **Adaptador local con Cache API y fallback inyectado.** La implementación usará una interfaz pequeña de `get/put/delete/invalidate/version/usage`, con una implementación basada en `Cache` para blobs y metadatos mínimos versionados. Las pruebas podrán inyectar un almacén memoria que simule cuota, corrupción y limpieza. Se elige esta frontera sobre `localStorage` porque permite bytes de audio sin serialización; no se añade una dependencia externa ni se obliga a un service worker.

2. **Identidad exacta por versión + locale + audio ID + namespace.** El manifiesto es la fuente de identidad y el namespace evita mezclar perfiles o sesiones. El resolver recibe el adaptador como dependencia opcional: en offline solo acepta un hit válido; en online la precarga por demanda queda explícitamente acotada y no cambia el resolver editorial.

3. **Cuota explícita y recuperación no bloqueante.** Antes de insertar se comprueban bytes configurados y cuota disponible; una entrada nueva puede rechazarse o desalojar únicamente entradas cacheables según una política determinista. Cualquier `QuotaExceededError`, `SecurityError`, JSON inválido o blob no válido produce diagnóstico y fallback, nunca una excepción que detenga el juego.

4. **Invalidación selectiva por catálogo.** Una versión nueva invalida entradas de la misma clave lógica que no coincidan con la versión vigente. Los locales/IDs no afectados se conservan. La reconstrucción no reintenta indefinidamente: se limita a la solicitud actual o a la lista acotada de precarga.

5. **Matriz como función de datos, no como auditoría de archivos.** La matriz consumirá el catálogo real de eventos y entradas/pendientes de cada manifiesto. Comparará claves `locale:evento:audio_id` cuando existan y producirá estados explícitos; no inferirá eventos desde el conteo del inventario ni convertirá un registro extra en cobertura.

6. **Integración por composición.** `NarrationAudioPlayer` consultará el cache adapter antes de construir el elemento de audio, manteniendo el resolver y los diagnósticos existentes. La matriz reutilizará `editorial-contract.js` y `editorial-manifest-importer.js`; no duplicará reglas de locale ni mutará manifiestos.

## Risks / Trade-offs

- **[Cache API no disponible o bloqueada] →** usar el adaptador memoria solo para la sesión, informar estado no persistente y mantener texto/juego.
- **[Cuota o blobs grandes] →** imponer límites de bytes y entradas, conservar hits recientes/solicitados y registrar el rechazo; nunca intentar el lote completo.
- **[Manifiesto parcial] →** producir `missing`/`invalid`/`extra` sin certificación y conservar fallback textual.
- **[Eventos del catálogo cambian entre versiones] →** versionar la matriz junto al catálogo y no reutilizar asociaciones por posición o por idioma.
- **[Regresión del reproductor] →** conservar las pruebas de #69 y #76–78, añadir fixtures de hit/miss offline y ejecutar unitarias y E2E locales con red bloqueada.

## Migration Plan

Durante Apply se añadirá el adaptador y la matriz, se conectará el reproductor mediante inyección y se mantendrá el comportamiento anterior cuando no haya adaptador. Se validará primero con fixtures locales de #76–78; ante fallo de almacenamiento se revierte la integración del adaptador y el resolver vuelve a entregar fallback textual. No hay migración de datos durables, despliegue ni cambio de infraestructura.

## Open Questions

No quedan preguntas que cambien el contrato, la arquitectura o el desglose de tareas; los límites operativos de tamaño y número de entradas se fijarán como configuración local cubierta por pruebas de cuota.
