# Proposal

## Why

Tras integrar #85, Múltiplo necesita una aceptación final y reproducible que consolide los dictámenes trilingües existentes sin repetir importaciones ni matrices completas. El riesgo restante es transversal: confirmar que el cambio de locale en tiempo real no altera progreso, evaluación ni perfiles, que la preferencia sobrevive una recarga y que el audio se cancela y degrada a texto correctamente.

## What Changes

- Crear un protocolo local de aceptación para #86, dependiente de la integración de #85 y limitado a Pilopia/multiplo.
- Verificar en un navegador local el cambio de `es-419`, `pt-BR` y `en-US`, su resolución por precedencia y fallback vigente, la persistencia de preferencia y la conservación de progreso y evaluación.
- Verificar que al cambiar locale se cancela el audio anterior y que el texto equivalente mantiene la navegación cuando el audio falta, está silenciado o falla.
- Consolidar los dictámenes independientes de #83, #84 y #85 sin reimportar, recontar ni repetir sus matrices completas; emitir conclusión global NO APTO si alguno es NO APTO.
- Registrar faltantes y defectos concretos con URL cuando exista, ID, locale y error, distinguiendo acceso al recurso, catálogo y acceso al TSV.
- Entregar evidencia de comandos, resultados, límites y bloqueos reales con mocks, datos sintéticos y red externa bloqueada.
- No declarar despliegue, cobertura inexistente, eficacia clínica o pedagógica, transporte/integridad de MP3 ni aprobación editorial nueva.

## Capabilities

### New Capabilities

- `integrated-acceptance-language-switching`: aceptación integral posterior a #85 para consolidar dictámenes QA y comprobar locale dinámico, persistencia transversal, evaluación/progreso invariantes y cancelación/fallback de audio.

### Modified Capabilities

<!-- No se modifican requisitos canónicos existentes; el Change añade el contrato de aceptación de la integración y reutiliza sus invariantes. -->

## Impact

- Artefactos de QA locales, fixtures sintéticos y comprobaciones de navegador configuradas; la implementación, si Verify identifica un faltante, se limitará a los escenarios aprobados por este Change.
- Reutiliza los contratos existentes de internacionalización, audio, persistencia, progreso/evaluación y QA; no añade backend, API, infraestructura, dependencias de publicación ni activos sonoros.
- La evidencia se vincula a Request #86 y a los dictámenes de #83, #84 y #85, manteniendo la cadena FIFO y la trazabilidad OpenSpec.
