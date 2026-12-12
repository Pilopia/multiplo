# Design

## Context

El runtime ya expone la aventura continua, selección determinista, adaptación, recuperación, retos omitibles y fallback de audio mediante contratos separados. Este Change añade la superficie de validación del AI-06 sobre esa línea base; no cambia el flujo infantil ni sincroniza todavía las specs canónicas. La QA depende del PR integrado del issue 79 y debe ejecutarse en el worktree local con datos sintéticos.

## Goals / Non-Goals

**Goals:**

- Crear un harness reproducible que instancie los cuatro perfiles sintéticos y ejecute exactamente tres ciclos por perfil.
- Capturar trazas estructuradas de selección y transiciones para comparar fases, objetivos, razones, mecánicas, dificultad, repaso y variedad.
- Probar en navegador local el recorrido completo, la omisión de retos y los límites de red/audio definidos por AI-06.
- Hacer que fallos de alcance o dependencia sean diagnósticos y que la evidencia diferencie aprobado, pendiente y bloqueado.

**Non-Goals:**

- Rediseñar el orquestador, el motor adaptativo, el catálogo, la evaluación matemática o la UI fuera de defectos demostrados por estas pruebas.
- Repetir importación editorial, QA lingüística integral, auditoría del inventario de audio o pruebas de transporte de MP3 de los issues 75–78.
- Usar API pública, Drive, TSV remoto, datos infantiles reales, despliegue, infraestructura, Pages, workflows, backend o nuevos servicios.
- Declarar eficacia o certificación de aprendizaje, ni ejecutar los issues 53, 56 completo o posteriores.

## Decisions

1. **Fixtures sintéticos versionados y perfiles aislados.** Cada perfil tendrá estado, historial, objetivo y semilla explícitos. Se elige esta forma sobre datos compartidos para que la comparación sea repetible y no oculte contaminación entre perfiles.

2. **Trazas como contrato de observación.** La prueba emitirá registros estructurados por selección/transición con los campos mínimos de la spec. Se elige frente a aserciones agregadas únicamente porque permite explicar por qué dos rutas difieren y conservar evidencia reproducible.

3. **Oráculo de invariantes, no de eficacia.** Las aserciones comprobarán fases, límites, variedad disponible, repaso, omisión sin penalidad, aislamiento, fallback y ausencia de red. No se inferirá aprendizaje a partir de aciertos de fixtures ni de una ruta concreta.

4. **Dos capas de ejecución local.** Las pruebas unitarias/integración verificarán perfiles, semillas y comparación de trazas; el ejecutor configurado realizará las comprobaciones E2E en Chromium local con bloqueo de red y viewport representativo. Esto separa determinismo del motor de observación real de UI.

5. **Guard de dependencia antes del recorrido.** El harness comprobará la identidad/estado local del predecesor #79 antes de ejecutar escenarios del #80. Se elige un fallo explícito sobre continuar con evidencia inválida; el resultado deberá identificar el bloqueo sin modificar commits ni ramas.

6. **Audio como dependencia tolerante.** Los escenarios inyectarán fixtures válidos y ausentes, verificando texto equivalente y continuidad. No se incorporan binarios, URLs remotas, TTS/STT ni una segunda auditoría del lote aprobado.

## Risks / Trade-offs

- **[Riesgo]** La variedad puede depender del catálogo habilitado y no existir una ruta distinta para una combinación muy pequeña. → Registrar la disponibilidad real, exigir diferencia solo cuando haya alternativas y marcar el caso como limitación concreta, no fabricar variedad.
- **[Riesgo]** La prueba E2E puede ser frágil frente a texto o timing de UI. → Preferir estados/roles accesibles y eventos observables, mantener los oráculos pedagógicos en la capa de dominio y bloquear esperas no deterministas.
- **[Riesgo]** El estado del predecesor puede no ser verificable desde el worktree. → Fallar cerrado con un bloqueo documentado; no asumir integración ni ejecutar contra remoto.
- **[Riesgo]** Un recurso de audio ausente puede confundirse con una regresión de contenido. → Separar el fixture de audio del resultado de navegación y comprobar siempre el fallback textual.
- **[Riesgo]** La evidencia podría interpretarse como validación educativa. → Etiquetar explícitamente la salida como QA técnica/pedagógica del recorrido, conservar la no-certificación en escenarios y resumen, y separar observación infantil futura.

## Migration Plan

No hay migración de datos, API ni despliegue. En Apply se añadirán únicamente fixtures, harness y pruebas necesarias; en Verify se ejecutarán los comandos declarados con red externa bloqueada, se conservarán trazas y resultados, y se retirará cualquier helper temporal que duplique rutas sin dejar código muerto. El rollback consiste en revertir los artefactos del Change; no se toca almacenamiento productivo ni historial local del jugador.

## Open Questions

Ninguna. Las decisiones que afectan alcance, dependencia, campos de traza y límites de audio están fijadas por el issue 80 y AI-06.
