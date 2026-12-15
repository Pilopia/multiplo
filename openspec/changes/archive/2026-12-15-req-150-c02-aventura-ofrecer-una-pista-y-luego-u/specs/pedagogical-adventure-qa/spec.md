# Spec Delta

## ADDED Requirements

### Requirement: La QA de C02 prueba la secuencia visible y su evidencia negativa y positiva

La QA SHALL recorrer desde la entrada normal de Aventura, mediante controles visibles del navegador, un ejercicio obligatorio con dos errores, uso voluntario de pista, fallo posterior y oferta de alternativa más fácil. SHALL incluir una prueba negativa que reproduzca el avance o la ausencia de ayuda del comportamiento previo y una prueba positiva que observe la secuencia nueva, la conservación de objetivo y recompensa, la ausencia de castigo y la clasificación asistida. El navegador SHALL ejecutarse localmente con Chromium/Puppeteer, datos sintéticos y red externa bloqueada; las capturas o clip SHALL corresponder al recorrido real.

#### Scenario: La regresión negativa falla contra el comportamiento previo
- **DADO** un ejercicio obligatorio configurado como en la línea base
- **CUANDO** la prueba intenta superar dos errores sin la oferta de pista o avanza sin resolver la ayuda requerida
- **ENTONCES** la prueba identifica el comportamiento inválido previo y queda registrada como regresión negativa, sin usar llamadas directas a funciones internas para simular al niño

#### Scenario: La prueba positiva observa pista y alternativa
- **DADO** un servidor local, un perfil sintético y un ejercicio obligatorio accesible desde `Jugar`
- **CUANDO** el executor realiza dos errores, pulsa el control visible de pista, vuelve a fallar y pulsa el control visible de alternativa
- **ENTONCES** observa una pista no reveladora, conserva el objetivo y la recompensa, ofrece una representación más fácil sin castigo y registra el resultado asistido separado de dominio autónomo

#### Scenario: La evidencia respeta el límite pre-PR1
- **DADO** una ejecución local previa a PR1 y otra ejecución posterior parametrizada
- **CUANDO** se lanza el E2E sin `MULTIPLO_STAGING_URL` o con esa variable definida
- **ENTONCES** la primera usa solo el servidor local sin solicitudes a sitios públicos, Pages o API real, y la segunda acepta la URL parametrizada para CI sin exigir ni ejecutar staging LAN antes de PR1

