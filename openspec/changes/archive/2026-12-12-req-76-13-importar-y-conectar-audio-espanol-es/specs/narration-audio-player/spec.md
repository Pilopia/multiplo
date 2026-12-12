# Spec Delta

## ADDED Requirements

### Requirement: Resuelve localmente el audio español solicitado

El reproductor SHALL aceptar `audio_id` y locale y, para `es-419`, SHALL resolver mediante el manifiesto local importado sin consultar red, crear rutas, mapear otro ID ni sustituir el locale.

#### Scenario: Reproducción del ID español correcto

- **DADO** un `audio_id` válido y un fixture local `es-419`
- **CUANDO** se solicita la narración
- **ENTONCES** el resolver solicita únicamente ese recurso español, conserva el texto equivalente y permite continuar la actividad

#### Scenario: No se sustituye el idioma

- **DADO** que el recurso `es-419` no está disponible
- **CUANDO** se solicita su reproducción
- **ENTONCES** el resolver devuelve ausencia controlada y no intenta un recurso `pt-BR`, `en-US` ni otro locale

### Requirement: Reporta fallos concretos sin bloquear el juego

Un fallo de resolución, decodificación o reproducción SHALL producir un diagnóstico controlado con URL cuando exista, `audio_id`, locale y error. SHALL mantener visible el texto español, no reintentar automáticamente de forma agresiva y no afirmar que el audio fue escuchado si no hubo escucha observable.

#### Scenario: Recurso español corrupto

- **DADO** un fixture `es-419` corrupto o una reproducción rechazada
- **CUANDO** se intenta reproducir
- **ENTONCES** se devuelve el error concreto, se conserva el texto y la navegación permanece funcional sin reintentos automáticos

#### Scenario: Escucha no realizada

- **DADO** que la resolución o reproducción no confirma escucha
- **CUANDO** se genera la evidencia del evento
- **ENTONCES** se registra el fallo o estado no confirmado y no se declara que el audio fue escuchado

### Requirement: Conserva cancelación y aislamiento del reproductor

El resolver `es-419` SHALL mantener como máximo una reproducción activa, cancelar la anterior ante una nueva solicitud o cambio de ruta/locale y aislar callbacks tardíos de recursos cancelados.

#### Scenario: Nueva solicitud cancela la anterior

- **DADO** un clip `es-419` activo
- **CUANDO** llega otra solicitud o cambia la ruta
- **ENTONCES** se cancela el clip anterior, no se superpone audio y solo la solicitud vigente puede actualizar el estado

### Requirement: Valida el conector con fixtures y navegador local

La validación SHALL usar fixtures sintéticos, mocks, red externa bloqueada y un ejecutor de navegador local para comprobar el flujo observable. No SHALL navegar a Drive, la API común o sitios públicos ni desplegar.

#### Scenario: Recorrido local con audio disponible y ausente

- **DADO** un fixture español válido y otro ausente
- **CUANDO** el ejecutor recorre la reproducción en un navegador local
- **ENTONCES** el clip válido se asocia a su ID y el ausente conserva texto, controles y navegación sin llamadas externas
