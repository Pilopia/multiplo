# Design

## Context

El repositorio ya dispone de contratos de locale, fallback textual, activos de Fola y coordinación de audio; #68 es el predecesor requerido. Este Change agrega la frontera mínima para resolver y reproducir narración por `audio_id`/locale sin convertirla en catálogo editorial ni en transporte de MP3. La motivación está en `proposal.md` y el comportamiento contractual en los deltas de `specs/`.

## Goals / Non-Goals

**Goals:**

- Aislar resolución de recurso, ciclo de vida de reproducción y diagnóstico en un servicio local pequeño.
- Hacer deterministas la cancelación por nueva solicitud, ruta, evento y locale, y el descarte de callbacks obsoletos.
- Permitir pruebas sin navegador real ni red mediante fábricas y resolutores inyectados.
- Conservar texto, navegación y juego invitado ante cualquier fallo multimedia.

**Non-Goals:**

- No mapear eventos a narraciones ni seleccionar qué debe decir Fola.
- No importar, validar, contar, sintetizar, transportar o exigir MP3 reales.
- No añadir controles de UI, reproducción global nueva, API, backend, telemetría o infraestructura.
- No cambiar el catálogo i18n fuera del evento de cambio de locale ni habilitar locales incompletos.

## Decisions

1. **Servicio con dependencias inyectadas.** La interfaz recibirá un resolutor `(audioId, locale)` y una fábrica de reproductor. Esto permite fixtures sintéticos y mocks, evita `Audio` global en pruebas y mantiene la política local. Se descarta acoplar la capacidad a un catálogo de eventos, porque #69 no autoriza el mapeo editorial.

2. **Token de solicitud y cancelación explícita.** Cada solicitud obtiene una generación vigente; al comenzar otra o recibir una señal de transición, se pausa/cancela el recurso actual y se invalida su generación. Los callbacks solo pueden resolver la generación vigente. Se descarta confiar únicamente en `ended` o `pause`, que no protegen contra eventos tardíos.

3. **Resultado estructurado de fallo.** La frontera devuelve éxito o fallo controlado con `audio_id`, locale, URL cuando exista y error normalizado. El consumidor conserva el texto equivalente y decide la presentación. Se descarta propagar excepciones de reproducción al flujo del juego.

4. **Evento de locale como señal de ciclo de vida.** Se amplía el contrato existente de cambio manual para que una integración pueda cancelar audio activo antes de la transición. El reproductor no cambia el locale lógico, no decide disponibilidad efectiva y no crea un selector.

5. **Pruebas por capas.** Las pruebas unitarias cubren resolución, exclusión de solapamiento, cancelación y errores; una integración local verifica el evento de locale y el fallback. Las pruebas usarán fixtures, datos sintéticos y red bloqueada. No se añade un runtime de navegador ni una dependencia externa para este Change.

## Risks / Trade-offs

- [La plataforma puede rechazar `play()` por política de gesto] → tratarlo como fallo no bloqueante y conservar texto/navegación; el gesto y los controles existentes siguen siendo responsabilidad de sus consumidores.
- [Un recurso resuelto puede fallar después de iniciar] → invalidar la generación al cancelar y normalizar el callback tardío sin tocar el estado vigente.
- [La capacidad puede confundirse con el mapeo editorial existente] → mantener el contrato de entrada limitado a `audio_id`/locale y dejar explícitamente fuera eventos, inventario y selección de clips.
- [Locales incompletos podrían activar audio prematuramente] → consumir solo el locale operativo que el contrato i18n ya habilite y usar fixtures para los restantes.

## Migration Plan

No hay migración de datos ni despliegue. Tras integrar el PR de #68, se implementa el servicio y sus pruebas dentro del Change; los consumidores existentes pueden adoptarlo en incrementos posteriores autorizados. El rollback consiste en retirar la integración del servicio y conservar el fallback textual y el coordinador de audio existente, sin tocar infraestructura ni activos preparados.

## Open Questions

No hay preguntas abiertas que cambien el contrato, el enfoque o la descomposición de tareas.
