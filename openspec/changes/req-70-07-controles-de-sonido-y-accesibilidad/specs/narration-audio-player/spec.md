# Spec Delta

## MODIFIED Requirements

### Requirement: Reporta fallos de audio de forma controlada y no bloqueante

El reproductor SHALL convertir un recurso ausente, corrupto, una URL inválida o un rechazo de reproducción en un resultado de fallo controlado. Cuando exista una URL, el diagnóstico SHALL identificar URL, `audio_id`, locale y error concreto; el fallo SHALL conservar siempre visible el texto equivalente y no SHALL interrumpir el juego ni provocar reintentos agresivos. Una consigna cuyo autoplay fue rechazado SHALL poder solicitarse de nuevo únicamente tras un gesto explícito del jugador, una vez por activación, sin solapar la reproducción anterior.

#### Scenario: Recurso ausente
- **DADO** un `audio_id` y locale sin fixture resoluble
- **CUANDO** se solicita la reproducción
- **ENTONCES** se devuelve un fallo controlado con `audio_id`, locale y error de ausencia, sin llamada externa y sin bloquear la interacción

#### Scenario: Recurso corrupto o reproducción rechazada
- **DADO** un fixture corrupto o una plataforma que rechaza `play()`
- **CUANDO** se solicita la reproducción
- **ENTONCES** se devuelve un fallo controlado con el error concreto, se conserva el texto equivalente y el juego continúa operativo

#### Scenario: No se hacen reintentos agresivos
- **DADO** un fallo de resolución o reproducción
- **CUANDO** termina la solicitud
- **ENTONCES** el reproductor no repite automáticamente la solicitud ni contacta servicios externos

#### Scenario: Reintento explícito después de autoplay bloqueado
- **DADO** que el intento automático de la consigna vigente fue rechazado por el navegador
- **CUANDO** el jugador realiza un gesto y activa Repetir
- **ENTONCES** el reproductor intenta únicamente esa consigna, cancela la solicitud previa si aún existe, no superpone audio y devuelve un resultado controlado si vuelve a fallar

#### Scenario: Fallback visible independiente del reproductor
- **DADO** que falta, falla o está silenciado el recurso de una consigna
- **CUANDO** el jugador usa teclado o toque para continuar
- **ENTONCES** el texto equivalente y los controles permanecen visibles y la actividad continúa sin depender de audio audible
