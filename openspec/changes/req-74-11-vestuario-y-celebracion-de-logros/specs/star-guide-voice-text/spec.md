# Spec Delta

## ADDED Requirements

### Requirement: Ofrece celebración breve y Continuar
La guía SHALL presentar texto visible y, cuando exista un fixture autorizado y el sonido esté activo, voz o efecto breve para un logro nuevo. SHALL ofrecer Continuar de inmediato, permitir no abrir el vestuario y no SHALL repetir felicitaciones por re-renderizado o por el mismo evento.

#### Scenario: Celebración de logro nuevo
- **DADO** un logro nuevo confirmado
- **CUANDO** se muestra la celebración
- **ENTONCES** aparece un texto breve, se intenta el recurso autorizado sin bloquear y el control Continuar permite seguir sin vestuario

#### Scenario: Repetición sin duplicado
- **DADO** el mismo logro confirmado y una celebración ya presentada
- **CUANDO** se vuelve a renderizar o se recarga
- **ENTONCES** se conserva una sola celebración lógica y no se repite una felicitación hablada ni se altera el estado educativo

### Requirement: Respeta mute, locale y accesibilidad en celebración
El control de celebración, Continuar, equipar y quitar SHALL tener nombres accesibles, foco visible y operación por teclado y toque. El texto SHALL estar disponible en `es-419`, `pt-BR` y `en-US`, y mute SHALL detener voz y efectos sin detener la navegación.

#### Scenario: Celebración con mute
- **DADO** mute activo y un logro nuevo
- **CUANDO** se presenta la celebración
- **ENTONCES** no se reproduce audio, el texto localizado permanece visible y Continuar funciona

