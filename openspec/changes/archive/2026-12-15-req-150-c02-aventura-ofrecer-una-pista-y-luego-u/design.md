# Design

## Context

La propuesta modifica únicamente el flujo local de actividades obligatorias de Aventura y su adaptación determinista. La línea base ya conserva el primer intento, las ayudas y el objetivo; el delta de C02 necesita hacer explícito el estado secuencial de la ayuda y verificarlo desde la entrada infantil normal. Las restricciones de producto, privacidad y publicación están en `proposal.md` y en las specs canónicas relacionadas.

## Goals / Non-Goals

**Goals:**

- Modelar por ejercicio el contador consecutivo y el estado de ayuda usado, para producir como máximo la secuencia pista → fallo posterior → alternativa más fácil.
- Mantener separado el payload original, el objetivo, el nivel persistente, la recompensa y la evidencia autónoma de cualquier representación asistida.
- Exponer ofertas voluntarias con texto accesible, audio opcional y controles visibles equivalentes por teclado y toque.
- Probar la transición real en navegador local y dejar preparado el parámetro de staging posterior a PR1.

**Non-Goals:**

- No cambiar el catálogo de objetivos, las reglas matemáticas, el sistema de estrellas, los desbloqueos, la API, el backend, la persistencia remota o la infraestructura.
- No introducir cronómetros, castigos, etiquetas de capacidad, IA en runtime, nuevas locuciones ni una ruta infantil separada.
- No ejecutar staging LAN, despliegues ni verificaciones contra URLs públicas durante Apply/Verify pre-PR1.

## Decisions

1. **Estado de ayuda por actividad, no global.** El estado se asocia al identificador estable de la actividad y se reinicia al cambiar de ejercicio. Esto evita que errores o una pista se hereden entre tarjetas. Una fase global de refuerzo se considera alternativa descartada porque perdería el contexto y podría duplicar la detección de errores.

2. **Disparador único y secuencia monotónica.** El contador llega a dos errores consecutivos una sola vez; entonces habilita la pista. La alternativa solo es elegible cuando la pista fue usada y el siguiente envío fue incorrecto. Rechazar una oferta no inventa otro disparador ni fuerza una transformación. Esto conserva el control del niño y evita reintentos agresivos.

3. **Representación alternativa con el mismo objetivo.** La selección más fácil reutiliza el objetivo y el validador vigente, modificando solo la representación o dificultad permitida por el catálogo. La actividad asistida conserva procedencia y no alimenta la señal de dominio autónomo. Se descarta bajar el nivel persistente porque C02 pide apoyo local, no progresión regresiva.

4. **Texto como contrato primario, audio como mejora.** Las nuevas claves de pista y cambio de estrategia se resuelven en el catálogo español existente. La guía intenta únicamente recursos aprobados si están disponibles; el fallo de audio no bloquea ni altera estado. No se añaden clips ni TTS.

5. **Prueba E2E desde la UI.** La regresión y la prueba positiva navegan desde `Jugar`, usan botones/controles visibles y capturan el recorrido. Los fixtures sintéticos controlan semilla y objetivo; no se invocan funciones internas para sustituir acciones del niño. El mismo test acepta `MULTIPLO_STAGING_URL` para CI posterior, pero por defecto solo arranca el servidor local y bloquea red externa.

## Risks / Trade-offs

- [Risk] La línea base puede tener varias rutas de respuesta para familias de actividad. → Centralizar la decisión en el contrato común de actividad obligatoria y delegar validación a la familia, cubriendo al menos el ejercicio representativo y regresiones de las rutas conectadas.
- [Risk] Una recarga durante la oferta podría duplicar la ayuda o perder el contador. → Persistir el estado confirmado junto al checkpoint existente con una transición idempotente; si el almacenamiento falla, continuar en memoria con aviso honesto.
- [Risk] Un texto nuevo puede quedar sin audio aprobado. → Tratar el texto visible como suficiente, registrar el faltante y no bloquear la entrega por sintetizar o inventar audio.
- [Risk] La prueba positiva podría pasar por atajos de implementación. → Revisar que todas las respuestas y ofertas se produzcan por controles visibles y conservar capturas/clip, trazas, comando y SHA en la evidencia de Verify.

## Migration Plan

No hay migración remota ni cambio de esquema. Los estados nuevos deben ser opcionales y tolerar checkpoints anteriores: una actividad recuperada sin metadatos C02 comienza con contador cero y sin pista usada. La retirada de cualquier ruta duplicada de detección se realizará dentro del mismo Change después de identificar sus escritores/lectores y repetir el E2E. Rollback: conservar el checkpoint compatible y retirar el adaptador C02 sin modificar historial ni recompensas.

