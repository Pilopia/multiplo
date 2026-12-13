# Proposal

## Why

El recorrido integrado de Múltiplo necesita una aceptación local reproducible que consolide la evidencia de QA de los dos incrementos predecesores sin convertirla en una nueva matriz lingüística, una auditoría del lote de audio ni una prueba contra producción. Este Change atiende el issue #82 para comprobar accesibilidad responsive, continuidad del juego ante audio alterado y regresiones del recorrido adulto/invitado antes de entregar el PR.

## What Changes

- Define una suite de QA local, sintética y con red externa bloqueada para el recorrido de inicio, actividad, transición y vestuario.
- Verifica móvil de 360 px, tablet y escritorio con teclado, toque y controles accesibles, incluyendo ausencia de overflow y foco operable.
- Consolida resultados de #80 y #81 después de confirmar la integración de #81, sin repetir las matrices lingüísticas de #83–85 ni ejecutar el issue original completo.
- Comprueba mute, repetición explícita, audio faltante o fallido y preservación del texto, la navegación y el juego invitado; registra URL, ID, locale y error cuando exista un fallo concreto.
- Sustituye cobertura obsoleta de rondas fijas por cobertura equivalente del flujo vigente y conserva la regresión de perfiles, continuidad, vestuario, audio y localización ya implementada.
- Entrega comandos reales, resultados, bloqueos y pendientes, y consolida la evidencia AI-01–05 sin certificar experiencia audible si faltan clips.
- Mantiene datos sintéticos, fixtures locales, invitados y perfiles aislados; no modifica infraestructura, publicación, API común, base path, workflows, otros repositorios ni despliega.

## Capabilities

### New Capabilities

- `qa-accessibility-experience-regressions`: contrato de aceptación transversal para accesibilidad responsive, recorrido integrado, audio alterado y regresiones locales del issue #82.

### Modified Capabilities

<!-- No se modifican los requisitos de las capacidades existentes; esta capacidad consume sus contratos sin reabrirlos. -->

## Impact

- Artefactos de QA y pruebas locales del repositorio, incluyendo checks unitarios y de navegador Chromium configurado, sin introducir una dependencia de producción.
- Evidencia y trazabilidad del Change a #82, #80 y #81, con #81 como dependencia de ejecución y sin convertir observación infantil consentida en gate técnico.
- Reutilización de contratos existentes de `pedagogical-adventure-qa`, `web-base-responsive-pwa`, `narration-audio-player`, `audio-coverage-matrix`, `session-recovery-orchestration` y `persistent-achievements-rewards`.
- No se esperan cambios de API, base de datos, infraestructura, Pages, DNS, Cloudflare, workflows ni publicación.
