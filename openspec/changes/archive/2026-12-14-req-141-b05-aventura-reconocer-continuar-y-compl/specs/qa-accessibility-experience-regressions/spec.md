# Spec Delta

## ADDED Requirements

### Requirement: La QA de B05 verifica Patrones desde la entrada normal

La cobertura SHALL recorrer la entrada normal de Aventura en Chromium/Puppeteer local con datos sintéticos y red externa bloqueada. SHALL comprobar una prueba negativa antes de la positiva para reconocer, continuar y completar, incluyendo tres alternativas de regla, longitudes 4/5/6, posición del hueco interior, foco, teclado/toque y avance único. El E2E SHALL aceptar `MULTIPLO_STAGING_URL` para CI posterior al PR1, sin exigir staging antes del PR1 ni sustituir acciones visibles por llamadas internas.

#### Scenario: La prueba negativa conserva la actividad
- **DADO** una tarjeta visible de reconocer, continuar o completar Patrones
- **CUANDO** el navegador elige una regla incorrecta, propone un distractor o coloca un término incorrecto
- **ENTONCES** observa feedback de error, no hay avance, no se revela la solución de reconocer y se conservan términos y posición del hueco

#### Scenario: La prueba positiva completa las tres variantes
- **DADO** el recorrido local iniciado desde `Jugar` o `Continuar`
- **CUANDO** el navegador realiza las acciones visibles correctas en reconocer, continuar y completar
- **ENTONCES** observa la aceptación de una sola solución, el avance único, longitudes deterministas por grado y ausencia de solicitudes a GitHub Pages, `https://api.pilopia.com` o staging LAN antes del PR1

#### Scenario: La interacción funciona con teclado y toque
- **DADO** una tarjeta B05 en viewport de 360 px y en escritorio
- **CUANDO** se activan sus controles con foco, teclado y toque
- **ENTONCES** todos los controles tienen nombre y foco utilizables, no hay desbordamiento horizontal y ambas entradas producen el mismo resultado funcional
