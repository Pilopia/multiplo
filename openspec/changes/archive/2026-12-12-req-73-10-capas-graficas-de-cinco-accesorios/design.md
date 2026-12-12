# Design

## Context

El Change archivado de #72 ya es la fuente de verdad para los cinco IDs de accesorios, sus logros, el namespace de perfil y el estado desbloqueado. Este Change añade únicamente la representación gráfica sobre estados visuales existentes de Fola. La propuesta define el alcance; esta decisión técnica se limita a resolver slots, anclas, capas y validación local dentro del frontend ligero.

## Goals / Non-Goals

**Goals:**

- Mantener un catálogo declarativo de cinco accesorios que consuma IDs de #72 sin duplicar condiciones ni persistencia de logros.
- Componer capas locales sobre las poses/expresiones existentes con geometría estable y orden determinista.
- Hacer que equipar, quitar y rechazar accesorios sea seguro por perfil y tolerante a recursos ausentes.
- Verificar la legibilidad responsive con fixtures sintéticos y comprobaciones observables de navegador local.

**Non-Goals:**

- No crear pantalla de vestuario, tienda, personaje nuevo ni flujo de compra.
- No modificar el motor de logros, estrellas, evidencia, dominio, progreso, sincronización o API.
- No producir ni auditar MP3, usar TTS/STT, añadir red en runtime ni cambiar Pages, DNS, workflows o despliegue.

## Decisions

### Catálogo visual separado, enlazado por ID

El catálogo gráfico será un registro local que referencia los IDs estables y desbloqueos de #72, y añade únicamente metadatos visuales (slot, anclas, orden y recurso). Se elige esta frontera sobre ampliar el catálogo de logros porque evita duplicar condiciones o crear un segundo estado de recompensa. Un ID inexistente o un recurso incompatible se trata como no componible.

### Slots y anclas por estado visual

Cada estado base de Fola expondrá anclas normalizadas en el mismo sistema de coordenadas que su composición. Los accesorios se posicionarán dentro de su slot y se ordenarán por una tabla determinista; no se usarán coordenadas de viewport ni transformaciones que dependan de una resolución concreta. Esto permite verificar el mismo contrato en móvil, tablet y escritorio.

### Estado visual efímero y validación de acceso

La selección visual se leerá del namespace activo y se actualizará solo después de validar que el accesorio está desbloqueado y es compatible. La operación fallida devuelve la composición anterior; no escribe en la evidencia educativa ni en el motor de recompensas. Si no existe persistencia visual disponible, la mascota sigue funcionando en memoria y no se promete supervivencia a una recarga.

### Recursos versionados y fallback

Se priorizarán los recursos gráficos ya versionados y compatibles con la mascota. No se introducirán generadores externos ni recursos de otro repositorio. El compositor omitirá recursos ausentes/corruptos y conservará la capa base; la UI seguirá exponiendo el estado por texto semántico y no dependerá de audio.

### QA local con executor de navegador

Las pruebas unitarias cubrirán el catálogo, slots, anclas, combinaciones y rechazo. Las comprobaciones de navegador observarán las cinco capas en viewports de 360 px, tablet y escritorio, combinaciones válidas, recurso ausente y accesorio bloqueado, con red externa bloqueada. Se reutilizarán los comandos declarados en `package.json` y se añadirán solo suites proporcionales al comportamiento.

## Risks / Trade-offs

- **[Riesgo]** Un recurso de accesorio puede tener proporciones o anclas incompatibles con una pose existente. → **Mitigación:** contrato de compatibilidad por estado, validación de geometría y omisión segura sin sustituir la mascota.
- **[Riesgo]** La lectura del estado de #72 puede mezclar namespaces. → **Mitigación:** resolver siempre el perfil activo antes de consultar desbloqueos y probar dos perfiles sintéticos alternados.
- **[Riesgo]** Muchas capas pueden ocultar expresión o contorno. → **Mitigación:** slots no superpuestos por contrato, orden estable, límites de escala y E2E visual/semántico en tres tamaños.
- **[Riesgo]** Confundir esta capacidad con una pantalla de personalización. → **Mitigación:** mantener la composición como servicio visual opcional de estados existentes y cubrir explícitamente la ausencia de vestuario en las pruebas.

## Migration Plan

1. Inventariar los recursos locales compatibles y mapearlos a los cinco IDs de #72.
2. Añadir el registro de slots/anclas y conectar el compositor a los estados visuales existentes sin cambiar el almacenamiento de recompensas.
3. Verificar equipamiento válido, combinaciones, rechazo, aislamiento y fallback en local con fixtures y red bloqueada.
4. Si el compositor falla, retirar su capa visual y conservar la mascota base y el juego educativo; no se requiere migración remota ni despliegue.

## Open Questions

No quedan preguntas abiertas que cambien el alcance, el contrato o la estrategia de implementación.
