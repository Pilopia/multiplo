# Design

## Context

El recorrido existente ya separa catálogo editorial, manifiesto, audio, progreso, evaluación y QA por incremento. Este Change añade una comprobación de integración posterior a #85; no reemplaza esos contratos ni vuelve a ejecutar sus matrices. La motivación y el alcance están en `proposal.md`; los comportamientos verificables están en `specs/integrated-acceptance-language-switching/spec.md`.

## Goals / Non-Goals

**Goals:**

- Usar el navegador Chromium configurado contra el servidor local y fixtures sintéticos para observar el cambio de locale, la recarga, la persistencia, la evaluación y la cancelación de audio.
- Representar cada dictamen de #83, #84 y #85 como entrada independiente y producir una conclusión determinista, con faltantes y límites explícitos.
- Reutilizar recursos locales ya aprobados y separar diagnóstico de acceso, catálogo y TSV.
- Mantener trazabilidad a #86, a la dependencia #85 y a los escenarios de la delta.

**Non-Goals:**

- Reimportar o auditar el inventario de 1.923 MP3, descargar TSV/MP3, comprobar transporte o integridad de audio, producir audio o usar TTS/STT.
- Repetir las matrices completas de #83–#85, modificar la API común, desplegar o cambiar Pages, DNS, Cloudflare, workflows, base path u otros repositorios.
- Introducir sincronización remota, backend, datos infantiles reales, una cuenta obligatoria o una afirmación de eficacia clínica/pedagógica.

## Decisions

1. **Una evidencia de aceptación separada de las matrices previas.** El consolidado consumirá referencias y resultados de #83–#85, y añadirá únicamente las comprobaciones transversales de locale, estado y audio. Esto evita duplicar cobertura y conserva el orden FIFO.

   Alternativa descartada: copiar o ejecutar de nuevo las matrices lingüísticas completas; produciría evidencia redundante y violaría el alcance del issue.

2. **Locale resuelto por una función observable del recorrido.** La evidencia probará preferencia manual válida, preferencia inválida y navegador soportado, verificando la precedencia y el fallback contractual a `en-US`. La preferencia se validará después de recarga dentro del mismo namespace.

   Alternativa descartada: inferir el locale desde el texto renderizado; no demostraría persistencia ni distinguiría fallback de una cadena accidental.

3. **Cancelación comprobada con un audio controlable.** El navegador usará mocks locales o un adaptador de reproducción existente que permita observar cancelación, ausencia de solapamiento y fallback textual. No se requieren archivos nuevos ni red externa.

   Alternativa descartada: validar audio real remoto; está fuera de QA y reabriría transporte/integridad de #75–#78.

4. **Conclusión global calculada por peor dictamen.** La consolidación conservará tres dictámenes por locale y aplicará `NO APTO` si uno lo es; faltantes o evidencia no ejecutada impiden certificar cobertura.

   Alternativa descartada: promediar resultados o declarar APTO parcial global; ocultaría un defecto concreto y contradice el contrato del issue.

5. **Diagnóstico con identidad completa del recurso.** Para cada fallo se conservarán URL si existe, ID, locale, error, tipo de acceso y estado del catálogo; el TSV tendrá su propia entrada de evidencia.

   Alternativa descartada: usar solo el ID o marcar todo como “catálogo”; impediría localizar la causa y mezclaría disponibilidad con asociación editorial.

## Risks / Trade-offs

- [Riesgo] Los dictámenes de #83–#85 pueden estar incompletos o no ser localizables. → Registrar el bloqueo exacto y mantener la conclusión NO APTO o bloqueada; no inventar cobertura.
- [Riesgo] El navegador puede ocultar la cancelación de un recurso no reproducible. → Usar un mock local con eventos observables de inicio, cancelación y finalización, además de comprobar texto y ausencia de solapamiento.
- [Riesgo] Una preferencia antigua o datos corruptos pueden contaminar la comprobación. → Crear namespaces sintéticos aislados por escenario, limpiar solo esos fixtures y verificar el valor persistido después de recarga.
- [Riesgo] La consolidación puede confundirse con una nueva auditoría editorial. → Mantener fuera conteos, hashes, bytes, decodificación, transporte y descarga; referenciar sus dictámenes previos sin repetirlos.

## Migration Plan

No hay migración ni despliegue. Durante Apply/Verify se añadirán únicamente fixtures, pruebas o evidencia dentro del Change. Si una comprobación falla, se conserva el resultado y se corrige dentro del alcance; si no puede resolverse, se entrega el dictamen NO APTO/bloqueado con evidencia. El rollback consiste en retirar los artefactos de este Change sin tocar contratos canónicos ni datos de producción.

## Open Questions

No quedan preguntas abiertas que cambien el alcance, los escenarios o la estrategia.
