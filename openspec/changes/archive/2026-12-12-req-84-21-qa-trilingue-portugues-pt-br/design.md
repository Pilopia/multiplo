# Design

## Context

El Request #83 ya define la matriz trilingüe y los fixtures locales para QA. Este Change agrega la especialización portuguesa posterior a #83 dentro de la capacidad existente `qa-accessibility-experience-regressions`; no cambia la aplicación, los manifiestos aprobados ni el transporte de audio.

## Goals / Non-Goals

**Goals:**

- Ejecutar una única matriz real con alcance y dictamen aislados para `pt-BR`.
- Hacer reproducibles los casos de mezcla de locales, claves ausentes, audio fallido, offline, accesibilidad y responsive.
- Mantener trazabilidad de dependencia, evidencia local, errores y límites del inventario.

**Non-Goals:**

- Repetir el QA `es-419`, auditar el inventario de 1.923 MP3 o comprobar transporte/integridad delegados a #75–78.
- Crear o modificar funcionalidades de producto, catálogos, infraestructura, API, publicación o datos persistentes.
- Usar red pública, datos infantiles reales, TTS/STT, despliegue o validación física como gate de este Change.

## Decisions

1. **Reutilizar el protocolo y fixtures de #83, filtrando el locale.** Esto evita dos matrices divergentes y hace explícita la independencia del dictamen. Se descarta copiar la suite española o crear un segundo inventario.
2. **Validar en capas unitarias y navegador local.** Las reglas de claves, parámetros, mezcla, diagnóstico y dependencia se prueban con fixtures; el recorrido observable usa Chromium local, servidor/mocks locales, red bloqueada y viewports definidos. Se descarta pedir navegación o comprobaciones asíncronas al operador humano cuando son automatizables.
3. **Fallar cerrado ante mezcla o red.** Un recurso de otro locale, una solicitud externa o un diagnóstico incompleto produce evidencia de fallo, conserva el texto accesible y no habilita fallback silencioso. Se descarta corregir datos durante la QA.
4. **Emitir un único resultado portugués independiente.** El informe separa `APTO`/`NO APTO` de cualquier resultado anterior y adjunta comandos, resultados y bloqueos. Se descarta inferir aptitud por existencia de documentación o por resultados de #83.

## Risks / Trade-offs

- [Riesgo] El predecesor #83 puede no estar integrado en el candidato → [Mitigación] hacer la dependencia una precondición explícita y detener la ejecución con bloqueo.
- [Riesgo] La matriz portuguesa puede contener una referencia cruzada accidental → [Mitigación] fixtures negativos que rechacen locale, clave y `audio_id` discrepantes antes del E2E.
- [Riesgo] Un clip ausente puede confundirse con un fallo del juego → [Mitigación] comprobar texto, foco, navegación y continuidad por separado, registrando diagnóstico completo.
- [Riesgo] El informe podría sobredeclarar cobertura → [Mitigación] exigir lista de comandos/resultados, casos no ejecutados y dictamen solo basado en evidencia local.

