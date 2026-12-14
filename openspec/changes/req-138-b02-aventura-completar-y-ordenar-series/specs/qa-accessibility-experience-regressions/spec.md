# Spec Delta

## ADDED Requirements

### Requirement: La QA de B02 prueba el recorrido visible de completar y ordenar

La cobertura de este Change SHALL recorrer la entrada normal de Aventura en
Chromium/Puppeteer local, con datos sintéticos y red externa bloqueada. SHALL
probar una serie ascendente o con hueco interior y una serie descendente desde
la tarjeta visible, incluyendo un caso negativo antes del positivo, foco y
avance único. SHALL soportar `MULTIPLO_STAGING_URL` para CI posterior al PR1 sin
exigir staging antes de PR1 ni sustituir las acciones del niño por llamadas a
funciones internas.

#### Scenario: La prueba negativa demuestra el fallo corregido
- **DADO** el recorrido local de Aventura y una serie con hueco o descendente
- **CUANDO** se elige una solución incorrecta o se comprueba un orden inválido
- **ENTONCES** la prueba observa feedback de error, conservación del intento y ausencia de avance

#### Scenario: La prueba positiva completa la interacción normal
- **DADO** una tarjeta de serie renderizada por el recorrido infantil
- **CUANDO** el navegador completa el hueco o reordena con controles visibles y comprueba
- **ENTONCES** observa la solución válida, foco utilizable y un único avance, sin solicitudes externas

### Requirement: Los controles de ordenar son accesibles sin arrastre

La QA SHALL comprobar los controles de mover por teclado y toque en un viewport
de 360 px y en escritorio. SHALL verificar nombre accesible, foco visible,
orden utilizable y ausencia de desbordamiento horizontal; la solución no SHALL
depender de arrastrar, color, movimiento o audio.

#### Scenario: Reordenamiento accesible en superficies soportadas
- **DADO** una serie descendente desordenada en la tarjeta
- **CUANDO** el adulto ejecuta los movimientos mediante teclado y mediante toque
- **ENTONCES** ambas entradas producen el mismo orden y ningún control esencial queda oculto o sin foco
