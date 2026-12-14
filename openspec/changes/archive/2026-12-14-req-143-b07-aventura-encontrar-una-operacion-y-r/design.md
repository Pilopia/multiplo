# Design

## Context

La línea base de #136 ya identifica actividades obligatorias de multiplicación por payload, mantiene la instancia durante los reintentos y protege el avance en la tarjeta de Aventura. B07 añade dos contratos de representación al catálogo y debe reutilizar esa frontera, sin duplicar la tarjeta de `multiplicacion-template-1`, cambiar sesiones históricas o alterar la ronda clásica.

## Goals / Non-Goals

**Goals:**

- Modelar las plantillas B07 como actividades dirigidas con un objetivo explícito, una representación visible y opciones validadas.
- Compartir un validador de solución única entre generación, tarjeta y pruebas, incluyendo la exclusión de conmutadas equivalentes.
- Hacer observables los tres grados mediante guía y complejidad, conservando el mismo objetivo matemático.
- Reutilizar la selección, estado de respuesta, feedback y transición de #136, con controles accesibles y evidencia E2E desde la entrada normal.

**Non-Goals:**

- No resolver el producto como respuesta de B07, introducir entrada libre, voz/STT, tiempo, penalización o arrastre obligatorio.
- No cambiar el catálogo de tablas/factores 1–10, la semántica dirigida, la ronda clásica, persistencia, dominio, recompensas, API o infraestructura.
- No migrar ni reinterpretar sesiones históricas, ni desplegar o ejecutar staging LAN antes de PR1.

## Decisions

1. **Payload dirigido para cada plantilla.** `template-2` almacenará objetivo y operaciones candidatas; `template-3` almacenará grupos, orientación indicada y expresiones candidatas. Esto permite que la UI valide la acción realizada sin inferir la respuesta desde el texto o la posición.

2. **Unicidad por equivalencia matemática, no por texto.** Antes de publicar opciones se compararán sus productos y, para el arreglo, su correspondencia con grupos y orientación. Una alternativa conmutada que también satisface el objetivo se descarta, aunque la cadena visible sea distinta.

3. **Grados como configuración de representación.** Exploración visual prioriza grupos y guía; apoyo añade una pista o estructura parcial; autónoma reduce la guía y aumenta la complejidad permitida. La semántica y el objetivo se mantienen constantes. Se consideró variar la tabla objetivo por grado, pero se descarta porque cambiaría el contenido matemático solicitado.

4. **Adaptador único de Aventura.** La elegibilidad seguirá determinada por el payload completo, no por fase, índice o texto. El estado pendiente/error/acierto será común a las tres plantillas; el manejador de transición comprobará el índice y el estado para impedir avances duplicados.

5. **Pruebas contractuales antes de E2E.** Primero se probarán semillas, orientación y unicidad (incluida la regresión negativa); después la E2E usará únicamente controles visibles. Se consideró probar solo el renderizado, pero se descarta porque no demostraría que la acción del niño es la que produce el resultado.

6. **Evidencia por etapas.** Apply/Verify ejecutará servidor local, Chromium/Puppeteer y red externa bloqueada. El soporte de `MULTIPLO_STAGING_URL` quedará preparado para `e2e-staging` posterior a PR1 y se marcará `POST_PR1_E2E_PENDING` hasta existir el SHA fusionado, sin despliegue manual.

## Risks / Trade-offs

- [Riesgo] El producto cuadrado puede producir conmutadas válidas o productos repetidos en distractores. → Mitigación: validar por equivalencia matemática y regenerar determinísticamente antes de renderizar.
- [Riesgo] La expresión visible puede inducir a evaluar por posición o texto. → Mitigación: payload dirigido, validador por factores/grupos y prueba explícita de `3×2` frente a una opción incompatible.
- [Riesgo] Añadir B07 al adaptador podría reclasificar actividades antiguas. → Mitigación: guardia de payload/versionado de plan y caso negativo de sesión histórica.
- [Riesgo] La guía de grados puede terminar cambiando el objetivo. → Mitigación: contrato de invariancia del objetivo y pruebas con la misma semilla/configuración por grado.
- [Riesgo] La E2E podría pasar por invocación interna o red pública. → Mitigación: entrada `Jugar`/`Continuar`, acciones de navegador visibles, bloqueo de red y registro de solicitudes.

## Migration Plan

No hay migración de datos ni cambios remotos. Apply añadirá catálogo, generadores, validadores, tarjeta y pruebas dentro del Change; los planes existentes conservarán payload. Verify ejecutará validación OpenSpec, pruebas unitarias/contractuales y E2E local. El rollback consiste en revertir el SHA candidato. La comprobación staging será posterior al merge de PR1; si falla, no se avanza a PR2 ni a Pages.
