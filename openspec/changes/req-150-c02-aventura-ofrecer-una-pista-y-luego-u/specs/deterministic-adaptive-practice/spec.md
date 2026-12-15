# Spec Delta

## ADDED Requirements

### Requirement: La adaptación distingue pista, fallo posterior y representación más fácil

El motor SHALL consumir una sola secuencia por ejercicio: dos errores consecutivos habilitan una oferta de pista; únicamente si la pista fue usada y el siguiente intento falla, habilita una oferta de representación más fácil del mismo objetivo. Cada oferta SHALL ser voluntaria, determinista para el mismo snapshot y semilla, y no SHALL volver a detectar errores ni crear una ruta paralela. La ayuda, la representación alternativa y sus resultados SHALL permanecer separados de la evidencia autónoma, sin modificar nivel persistente, estrellas, desbloqueos ni historial clásico.

#### Scenario: La pista se ofrece una sola vez tras dos errores
- **DADO** un snapshot de un ejercicio obligatorio con dos errores consecutivos y sin pista usada
- **CUANDO** el motor calcula el siguiente apoyo
- **ENTONCES** devuelve una única oferta de pista para el mismo objetivo, sin revelar la respuesta y sin cambiar el nivel persistente

#### Scenario: La alternativa depende de haber usado la pista
- **DADO** un ejercicio cuya pista fue usada y cuyo siguiente intento volvió a fallar
- **CUANDO** el motor calcula el siguiente apoyo
- **ENTONCES** devuelve una oferta voluntaria de representación más fácil del mismo objetivo y marca la ruta como asistida, sin contarla como dominio autónomo

#### Scenario: Un fallo sin pista no salta directamente a la alternativa
- **DADO** un ejercicio con dos errores consecutivos cuya pista fue rechazada o no fue usada
- **CUANDO** el motor calcula el apoyo siguiente
- **ENTONCES** conserva disponible la actividad original y no ofrece la representación más fácil como consecuencia del fallo hasta que exista un uso de pista seguido de otro fallo

#### Scenario: El mismo contexto produce la misma oferta
- **DADO** el mismo snapshot, versión, configuración y semilla, incluyendo contador y estado de ayuda
- **CUANDO** se planifica dos veces el apoyo del ejercicio
- **ENTONCES** el tipo, objetivo, representación y motivo técnico de la oferta son idénticos y no contienen datos personales

