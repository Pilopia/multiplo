# Design

## Context

La línea base ya tiene Inicio, una acción infantil `Jugar gratis`, una entrada `Opciones para adultos`, una superficie de identidad y un enlace de familias. La propuesta y los deltas de `adventure-continuous-orchestration`, `optional-identity-and-profile-access` y `web-base-responsive-pwa` definen el comportamiento objetivo. El diseño debe conservar el juego invitado, el estado de autenticación en memoria, los perfiles aislados y la navegación estática/PWA sin introducir API ni infraestructura.

## Goals / Non-Goals

**Goals:**

- Hacer inequívoca la jerarquía visual y de teclado: juego primero, entrada adulta después.
- Mantener una única superficie adulta para identidad, perfiles, sincronización y opciones, con retorno determinista al control que la abrió.
- Reutilizar el estado de navegación existente y preservar el foco sin duplicar vistas ni crear un flujo paralelo.
- Probar el recorrido real desde Inicio en Chromium local, incluyendo 360 px, teclado, invitado y retorno adulto.

**Non-Goals:**

- No cambiar OAuth, endpoints, consentimiento, perfiles, sincronización remota ni mensajes de error ya contratados.
- No crear registro, portal familiar, backend, telemetría, almacenamiento durable nuevo, framework, infraestructura o despliegue.
- No rediseñar la aventura interna, el catálogo de actividades, las recompensas ni los locales existentes.

## Decisions

### Reutilizar las vistas y el controlador de navegación existentes

La entrada infantil y la entrada adulta seguirán siendo controles de Inicio conectados al flujo de navegación actual. Se añadirá o ajustará únicamente la semántica de prioridad, visibilidad y retorno; no se crea un router o modal alternativo.

Alternativa considerada: añadir una pantalla intermedia de selección de audiencia. Se descarta porque añade una decisión innecesaria al recorrido infantil y contradice que `Jugar`/`Continuar` sea la acción principal.

### Guardar el origen de la entrada adulta para restaurar el foco

Al abrir la superficie adulta se conservará en memoria el elemento de origen o una referencia segura equivalente al control de Inicio. Al volver, se renderizará Inicio, se verificará que el control siga disponible y se restaurará el foco con un fallback seguro a Inicio. No se guardarán tokens, perfiles ni datos infantiles para resolver esta navegación.

Alternativa considerada: enfocar siempre el encabezado. Se descarta porque pierde el punto de partida y aumenta el recorrido de teclado.

### Mantener el adulto fuera del DOM interactivo del juego

La superficie adulta se ocultará o separará de forma que sus controles no queden disponibles en el recorrido infantil ni en el orden de tabulación cuando el juego está activo. La acción infantil permanecerá disponible sin autenticación y sin solicitudes de identidad.

Alternativa considerada: dejar todos los controles visibles con estilos secundarios. Se descarta porque conserva la mezcla que este Change debe eliminar y puede hacer que el niño active opciones adultas accidentalmente.

### Verificar con interacción de navegador y red bloqueada

La cobertura positiva y negativa se ejecutará desde la UI normal con Chromium/Puppeteer contra el servidor local. Se comprobarán viewport de 360 px, foco, orden de tabulación, retorno y ausencia de solicitudes externas; el soporte para `MULTIPLO_STAGING_URL` se preparará solo si el workflow E2E de staging existente lo requiere, sin ejecutar staging pre-PR1.

## Risks / Trade-offs

- [Riesgo] Selectores o expectativas históricas pueden asumir el texto/jerarquía anterior de Inicio → Mitigación: actualizar las pruebas afectadas con casos negativos y positivos trazables, conservando regresiones de invitado, familias y autenticación.
- [Riesgo] El foco puede perderse si la superficie adulta se cierra por navegación o respuesta tardía → Mitigación: capturar origen efímero, validar el elemento al volver y aplicar fallback a Inicio sin reintentos ni llamadas de red.
- [Riesgo] Un cambio visual puede introducir overflow a 360 px → Mitigación: E2E y comprobaciones de layout en 360×800, además de teclado y foco visible.
- [Riesgo] La superficie adulta podría activar autenticación durante una carga de invitado → Mitigación: mantener la regla de marcador de sesión existente y probar que `Jugar gratis` no produce solicitudes de identidad.

## Migration Plan

No hay migración de datos ni cambios de API. Apply modifica solo el frontend y sus pruebas; Verify ejecuta las suites locales con red externa bloqueada y registra comandos, resultados, SHA y evidencia visual. El rollback consiste en revertir el commit del candidato si la regresión de Inicio, invitado, identidad o accesibilidad no queda resuelta.
