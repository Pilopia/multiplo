# Tasks

## 1. Preparar el alcance y los fixtures sintéticos

- [x] 1.1 Verificar en la identidad del candidato que el PR del Request #80 está integrado y registrar el resultado; si no lo está, dejar un bloqueo concreto sin ejecutar la QA como evidencia del #81.
- [x] 1.2 Inventariar los writers, readers, namespaces y harnesses existentes para checkpoint, progreso, historial, recompensas y métricas, y registrar el mapeo a los escenarios del delta sin crear almacenes paralelos.
- [x] 1.3 Crear fixtures serializables con semillas fijas para perfil clásico migrable, invitado con progreso/preferencias/recompensas, dos perfiles aislados e instrumentación sintética; verificar que no contienen PII ni datos infantiles reales.

## 2. Validar recuperación y persistencia

- [x] 2.1 Añadir pruebas de interrupción y recarga en `warming`, `practice` y `closing`, incluyendo antes/después de transiciones; verificar fase, actividad, semilla y checkpoint recuperados sin evidencia ni cierre duplicados.
- [x] 2.2 Añadir pruebas de migración de historial clásico y recuperación repetida; verificar desbloqueos y procedencia conservados, ausencia de dominio fabricado y migración idempotente.
- [x] 2.3 Añadir pruebas de almacenamiento fallido/corrupto según el contrato vigente; verificar continuidad en memoria, aviso no bloqueante, historial válido preservado y ninguna finalización ficticia.
- [x] 2.4 Añadir pruebas del perfil invitado con preferencias y recompensas; verificar persistencia tras recarga/interrupción, recompensas idempotentes y separación entre evidencia pedagógica y cosmética.
- [x] 2.5 Añadir pruebas de dos perfiles y reset/alternancia contractual; verificar aislamiento de progreso, preferencias, historial y desbloqueos sin retroceso ni mezcla.

## 3. Validar privacidad y recursos locales

- [x] 3.1 Ejecutar la instrumentación existente con la red externa bloqueada e inspeccionar todos los registros/payloads producidos por las fixtures; verificar ausencia de voz, PII, datos infantiles reales y evidencia privada ajena.
- [x] 3.2 Añadir la comprobación de audio local ausente o fallido; verificar texto equivalente y continuidad del juego sin reintentos agresivos, descargas, archivos ficticios ni sustitución de locale.
- [x] 3.3 Verificar que el QA no obtiene TSV ni MP3 durante pruebas y que cualquier error editorial concreto conserva URL/ID/locale/error sin reabrir la aprobación del lote; registrar el resultado real.

## 4. Ejecutar y cerrar la evidencia

- [x] 4.1 Ejecutar las pruebas unitarias declaradas y el conjunto E2E local pertinente con semillas reproducibles, mocks y Chromium configurado; registrar comandos, resultados, trazas y fallos reales.
- [x] 4.2 Repetir la matriz completa después de cada corrección de defecto concreto y verificar que no se modificaron infraestructura, API, publicación, workflows o datos de usuario.
- [x] 4.3 Preparar la evidencia del PR del Request #81 con trazabilidad a escenarios, identidad exacta del candidato, bloqueos y pendientes; verificar que no se declara completado lo no ejecutado ni se presenta como certificación pedagógica.
