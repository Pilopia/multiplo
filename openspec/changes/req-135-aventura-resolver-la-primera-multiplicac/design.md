# Design

## Context

La tarjeta de Aventura ya renderiza fase, actividad y acciones, y el orquestador ya entrega planes v2 deterministas con índice/fase/plantilla. El problema es que la ruta de `warming` trata la actividad inicial como texto informativo y su manejador permite avanzar sin una respuesta. El cambio debe reutilizar esa ruta, el catálogo/generador existente y el runtime de localización, sin crear una pantalla, motor o almacenamiento paralelo. Véanse `proposal.md` y las deltas de `specs/` para el contrato observable.

## Goals / Non-Goals

**Goals:**

- Renderizar y resolver la actividad inicial de producto en la misma tarjeta y conservar el payload determinista durante los reintentos.
- Hacer que el estado de respuesta sea explícito: pendiente, error reintentable y acierto bloqueado con avance habilitado.
- Proteger tanto el control como el manejador de transición, manteniendo intactos los planes históricos y los retos opcionales.
- Entregar textos localizados y una comprobación de navegador reproducible para mouse/touch, teclado y 360 px.

**Non-Goals:**

- No redefinir el catálogo de multiplicación, la evaluación de las demás actividades, pistas, audio, recompensas, estrellas, checkpoint por respuesta ni migraciones de sesiones.
- No cambiar fases posteriores, omisión de retos, API, infraestructura, despliegue o configuración de Pages/staging.

## Decisions

1. **Reutilizar el plan y la tarjeta existentes.** La selección de actividad conservará el identificador/índice y marcará el caso nuevo por plantilla, fase y plan nuevo. Así la ruta normal sigue siendo la única entrada y un plan histórico no se transforma por sus valores visuales.

2. **Fijar la instancia al generarla.** El segundo factor y el arreglo ordenado de alternativas se derivarán una vez de la semilla/estado de la actividad y se conservarán en la instancia en memoria; el reintento solo compara el valor seleccionado con `a * b`. Se descarta regenerar distractores tras un error porque cambiaría el ejercicio que el niño está resolviendo.

3. **Estado de respuesta local y monotónico.** La actividad usará un estado pendiente/error/acertada. El error solo actualiza el mensaje anunciable; el acierto deshabilita las opciones y habilita `Continuar`. La función de avance comprobará de nuevo que la actividad está acertada y que el índice actual coincide, haciendo inocuo un evento duplicado o una llamada prematura.

4. **Controles semánticos existentes.** Las opciones serán botones nativos dentro del componente actual, con una única región de estado `aria-live` para feedback. El estilo existente se ajustará solo donde sea necesario para el orden visible, foco y ancho a 360 px; no se añadirá una dependencia de UI.

5. **Localización por claves, no por texto incrustado.** Las nuevas frases declararán sus parámetros en el catálogo existente para los tres locales requeridos. La consigna interpolará factores, pero la respuesta correcta solo se expondrá después del evento de acierto mediante el feedback autorizado.

6. **E2E de interacción real.** La prueba localizará botones y activará sus controles mediante la superficie de navegador; no llamará al manejador de respuesta/avance para simular al niño. El servidor será local por defecto y usará `MULTIPLO_STAGING_URL` únicamente como base explícita en el flujo posterior al merge.

## Risks / Trade-offs

- [Riesgo] El plan v2 puede contener actividades históricas con formas distintas. → Detectar el caso nuevo por sus metadatos autorizados y dejar intactos los demás payloads; cubrir reanudación histórica con prueba de regresión.
- [Riesgo] Un click/tecla duplicado puede avanzar dos veces. → Deshabilitar opciones tras acierto, validar el estado y el índice dentro del manejador y comprobar el índice siguiente en E2E.
- [Riesgo] Distractores deterministas pueden colisionar con el producto o quedar fuera de rango. → Generarlos mediante el validador existente y probar unicidad, rango y producto único para múltiples semillas/tablas.
- [Riesgo] El feedback localizado puede quedar incompleto en un locale. → Validar claves, parámetros y resolución en `es-419`, `pt-BR` y `en-US` antes del E2E; mantener texto visible si audio no existe.
- [Riesgo] La prueba staging se confunda con una validación pre-PR1. → Separar base URL opcional del arranque local, registrar la variable usada y no añadir despliegue/manual LAN al Change.

## Migration Plan

No hay migración de datos. Durante Apply se implementará el caso nuevo y se conservará el lector de planes previos; durante Verify se ejecutarán las pruebas unitarias/contractuales y los E2E locales exigidos. El rollback consiste en revertir el commit candidato, sin tocar sesiones guardadas ni infraestructura. La evidencia `e2e-staging` queda como paso `POST_PR1_E2E_PENDING` después de fusionar PR1.
