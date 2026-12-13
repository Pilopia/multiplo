# Design

## Context

El repositorio ya contiene contratos separados para internacionalización, completitud editorial, matriz de audio, reproductor, manifiesto local y QA de la aventura. Este Change agrega la aceptación del recorrido es-419 sobre esa línea base; no crea otro inventario, reproductor, importador, backend ni canal de transporte. La dependencia operativa es el PR integrado de #82 y la ejecución debe permanecer local, con datos sintéticos y red externa bloqueada.

## Goals / Non-Goals

**Goals:**

- Convertir el recorrido solicitado en comprobaciones reproducibles, trazables y observables para la matriz trilingüe, accesibilidad, matemática, audio degradado, responsive y estados offline/mute/autoplay.
- Reutilizar los contratos y fixtures existentes, diferenciando evidencia de fixture/local de evidencia de transporte real.
- Producir evidencia de comandos, resultados, capturas locales, diagnóstico por recurso y dictamen APTO/NO APTO sin sobredeclaración.

**Non-Goals:**

- Implementar nuevas funciones de juego, modificar contratos canónicos, reimportar o volver a contar audio, obtener recursos remotos, tratar datos infantiles reales o validar producción.
- Cambiar Pages, DNS, Cloudflare, workflows, base path, API común, otros repositorios, mini me o desplegar.
- Usar observación infantil o dispositivos físicos como sustituto de las comprobaciones automatizables; esas validaciones quedan como seguimiento separado.

## Decisions

1. **Una sola delta sobre `qa-accessibility-experience-regressions`.** La capacidad ya expresa el recorrido, fallback, responsive, perfiles y límites de QA. Se añade el contrato específico de #83 en vez de duplicar `internationalization-contract`, las specs editoriales o el manifiesto.
   - Alternativa rechazada: crear una capacidad de idioma/audio nueva, porque fragmentaría requisitos ya existentes y sugeriría una segunda fuente de verdad.

2. **Ejecutor Chromium local para el navegador.** Las vistas, eventos, viewport, teclado, toque simulado, foco, overflow y bloqueo de red se asignan al ejecutor configurado, con evidencia observable y serializada. Las comprobaciones de lector/artefactos físicos se documentan solo cuando el entorno realmente las realiza.
   - Alternativa rechazada: pedir al operador que navegue manualmente o usar `human_validation` para checks automatizables.

3. **Fixtures y recursos presentes como frontera de evidencia.** El QA consume manifiesto, fixtures y archivos ya importados; los errores mantienen `URL`, `audio_id`, locale y diagnóstico cuando esos datos existen. TSV y MP3 se mantienen como fuentes independientes y no se invoca transporte remoto.
   - Alternativa rechazada: descargar una muestra nueva o reauditar el lote, porque contradice la secuencia #75–78 y el alcance del issue.

4. **Dictamen conservador.** APTO requiere cobertura real de eventos requeridos y resultados reproducibles; cualquier ausencia, bloqueo o limitación se informa como NO APTO/bloqueo con causa, sin convertir documentación histórica en evidencia.
   - Alternativa rechazada: inferir cobertura desde la existencia de suites o artefactos no ejecutados.

## Risks / Trade-offs

- [El PR de #82 puede no estar integrado] → detener la ejecución y registrar el bloqueo; no emitir APTO.
- [El entorno no puede probar un lector físico] → ejecutar la cobertura automatizable, marcar la limitación y dejar seguimiento físico separado sin bloquear checks de navegador.
- [Falta o falla un recurso local] → conservar texto y juego funcional, registrar el diagnóstico individual y emitir NO APTO para la cobertura audible afectada.
- [Una suite histórica asume rondas o inventario antiguo] → identificarla, sustituirla solo por cobertura equivalente trazable y conservar la regresión pertinente.

## Migration Plan

No hay migración ni despliegue. En Apply se agregarán o ajustarán únicamente las pruebas/evidencias necesarias dentro del Change; Verify ejecutará los comandos locales, validará el delta y comprobará que no se tocaron superficies fuera de alcance. La reversión consiste en retirar los artefactos o cambios de QA del candidato sin modificar datos durables ni recursos aprobados.

## Open Questions

Ninguna que cambie el contrato, el enfoque o la secuencia. La disponibilidad concreta de una capacidad física de lector se resolverá como resultado de Verify, no como requisito para planificar.
