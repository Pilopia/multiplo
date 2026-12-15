# Design

## Context

Este Change compone capacidades ya existentes de Aventura, agrupaciones y retos opcionales; no crea un motor nuevo. El contrato de AI-2026-12-08 exige una aventura infantil continua con calentamiento, actividad central y cierre, mientras el Request #149 exige que la agrupación obligatoria y el reto opcional aparezcan en el plan y que solo el reto pueda omitirse. Las dependencias declaradas son #148 y #139; el Apply debe confirmar sus contratos disponibles antes de conectar consumidores.

## Goals / Non-Goals

**Goals:**

- Hacer que el plan sea la única entrada infantil y que sus pasos distingan `required` de `optional-challenge` de forma determinista.
- Reusar las tarjetas, validadores, semillas, orientación matemática, checkpoints y textos existentes para que el cambio sea una composición de motores, no una segunda implementación.
- Retirar únicamente los enlaces/entradas infantiles al catálogo sustituido, con evidencia de que no se eliminan rutas adultas.
- Cubrir el contrato con unitarias, una regresión negativa y una prueba positiva E2E real desde Inicio, usando controles visibles y capturas/clip local.

**Non-Goals:**

- No rediseñar ni reemplazar los motores de agrupaciones, sumas, patrones, preguntas, audio, progreso o recuperación.
- No añadir familias, mundos, objetivos, backend, API, IA en runtime, telemetría, autenticación, datos infantiles reales o dependencias pesadas.
- No modificar Pages, DNS, proxy, base path, workflows, infraestructura, sitios históricos ni desplegar.
- No cambiar el área adulta ni convertir el reto en requisito de puntaje, dominio, estrellas, desbloqueo o progreso.

## Decisions

### 1. El plan es la autoridad de navegación infantil

El orquestador conservará el plan determinista y expondrá el tipo de cada actividad. El renderer de Aventura resolverá `required` con la tarjeta del motor correspondiente y mostrará `optional-challenge` dentro del mismo flujo con una acción explícita de omisión. Esto evita que la UI infantil tenga que conocer un catálogo o duplicar reglas de selección.

Alternativa descartada: mantener enlaces a cada catálogo y confiar en que el niño elija el orden. Contradice el recorrido integrado y hace imposible probar que la agrupación obligatoria se ejecuta.

### 2. La omisión será una transición del plan, no una respuesta

Omitir el reto producirá una transición idempotente al siguiente estado contextual, sin enviar resultado de actividad, sin writers de evidencia evaluable y sin modificar recompensas o desbloqueos. Abandonar/reanudar reutilizará el checkpoint ya existente y no generará una actividad nueva.

Alternativa descartada: tratar la omisión como una respuesta incorrecta o como una actividad completada. Ambas opciones introducen penalidad o evidencia ficticia.

### 3. Retirada acotada de navegación

Antes de editar se hará inventario de callers y writers de las entradas infantiles al catálogo. Se retirará el enlace o selector únicamente cuando sea un consumidor sustituido por Aventura; se conservarán los enlaces del área adulta y cualquier ruta que no sea infantil. La prueba negativa debe demostrar el salto previo y la prueba positiva la ausencia de la ruta sustituida.

Alternativa descartada: borrar el catálogo y sus motores. No es necesario para el valor del Change y rompería el área adulta o capacidades reutilizadas.

### 4. E2E local como evidencia primaria

La prueba de navegador arrancará el servidor local, bloqueará red externa y navegará desde Inicio con Chromium. Las acciones se realizarán mediante botones, campos y navegación visibles; la captura/clip se guardará como artefacto de prueba local. El test aceptará `MULTIPLO_STAGING_URL` para el workflow futuro, pero pre-PR1 solo usará el worktree local y no contactará el contenedor staging.

## Risks / Trade-offs

- [Riesgo] Un plan previo no contiene el nuevo tipo de actividad → Mitigación: compatibilidad de lectura/reanudación y fixture explícito de plan nuevo; no reinterpretar checkpoints guardados.
- [Riesgo] Un enlace adulto comparte markup con una entrada infantil → Mitigación: inventario de selectores y prueba de roles/contextos antes de retirar; conservar el área adulta como consumidor separado.
- [Riesgo] Un reto omitido escribe evidencia por un callback compartido → Mitigación: prueba de aislamiento de writers y aserciones de estado antes/después de omitir.
- [Riesgo] La evidencia E2E depende de audio o almacenamiento → Mitigación: fallbacks textuales y fixture de almacenamiento local controlado; la navegación no espera audio.
- [Riesgo] El entorno staging aún sirve `main` antes de PR1 → Mitigación: soporte de URL/CI documentado sin ejecutar `192.168.0.194:8101` pre-PR1 ni desplegar manualmente.

## Migration Plan

No hay migración de datos, API ni infraestructura. En Apply se implementará el contrato en el worktree, se ejecutarán unitarias/contrato/E2E local y se verificará la ausencia de rutas infantiles sustituidas. El rollback consiste en revertir el candidato antes del PR; no se modifican datos durables ni specs canónicas durante este Change. La ejecución real de `e2e-staging` queda para CI después de PR1 y no es una tarea de este plan pre-PR.

## Open Questions

No quedan preguntas que cambien el contrato: el Request define que la agrupación es obligatoria, el reto es omitible y la navegación adulta se conserva. Los detalles de selectores y fixtures se decidirán contra el código existente durante Apply, sin alterar los escenarios.
