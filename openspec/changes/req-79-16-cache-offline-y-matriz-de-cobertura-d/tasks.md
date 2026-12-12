# Tasks

## 1. Contrato y almacenamiento de cache

- [x] 1.1 Definir el adaptador local versionado por `catalog_version`, locale, `audio_id` y namespace, reutilizando el esquema de manifiesto existente; verificar con pruebas de identidad, aislamiento y serialización determinista.
- [x] 1.2 Implementar almacenamiento de bytes/metadatos con límites configurables de peso, cuota y entradas, incluyendo hit, miss, `QuotaExceededError`, `SecurityError`, corrupción y fallback en memoria; verificar cada resultado con fixtures sintéticos.
- [x] 1.3 Implementar invalidación selectiva y recuperación de versión, limpieza o manifiesto incompatible sin borrar locales/IDs no afectados; verificar que el juego continúa y que no hay reintentos indefinidos.

## 2. Integración del reproductor offline

- [x] 2.1 Integrar el adaptador mediante dependencia inyectable en `NarrationAudioPlayer` y mantener la resolución estricta por locale/ID y la regla de una sola reproducción; verificar regresiones de #69 y #76–78.
- [x] 2.2 Añadir resolución offline de hit cacheado, miss con fallback textual y diagnóstico con URL/ID/locale/error cuando corresponda; verificar cambio de idioma, ruta, mute, autoplay rechazado y callback tardío.
- [x] 2.3 Implementar precarga acotada o por demanda sin enumerar el inventario completo y sin descargar desde red en QA; verificar que el primer acceso y el cambio de idioma respetan los límites de bytes/cuota.

## 3. Matriz de cobertura editorial

- [x] 3.1 Enumerar desde los contratos locales únicamente familias, fases, retos, logros y vestuario realmente existentes, incluyendo eventos text-only; verificar exclusión de incrementos futuros y ausencia de IDs inventados.
- [x] 3.2 Implementar el cruce determinista contra manifiestos `es-419`, `pt-BR` y `en-US`, con estados `covered`, `missing`, `extra`, `invalid` y `not-applicable`, preservando URL, ID, locale, evento y error; verificar casos completos, parciales y discrepantes.
- [x] 3.3 Mantener separado el resultado de cobertura del inventario de 1.923 MP3 y del acceso editorial al TSV; verificar que no hay recuento, descarga, producción ni certificación de cobertura incompleta.

## 4. QA local, trazabilidad y cierre

- [x] 4.1 Añadir pruebas unitarias para cache, cuota, invalidación, recuperación, matriz y fallback textual con mocks y datos sintéticos; verificar con los comandos declarados pertinentes de `package.json` y registrar salidas reales.
- [x] 4.2 Añadir recorrido E2E local en Chromium para online→offline, hit/miss, cambio de locale, texto equivalente, accesibilidad y ausencia de overflow; verificar red externa bloqueada y resultado observable.
- [x] 4.3 Actualizar únicamente la trazabilidad/artefactos afectados con Request #79, dependencia integrada #78, sustitución del fragmento de #60, evidencia de comandos y pendientes no certificados; verificar que no se tocan infraestructura, Pages, API, otros repositorios ni se despliega.
