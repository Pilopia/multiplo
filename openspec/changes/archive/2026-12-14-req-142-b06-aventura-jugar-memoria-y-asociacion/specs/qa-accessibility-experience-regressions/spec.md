# Spec Delta

## ADDED Requirements

### Requirement: QA de B06 prueba el recorrido visible y sus límites

La validación de B06 SHALL incluir una prueba contractual negativa antes de la positiva y una E2E de navegador desde `Jugar` o `Continuar`, usando Chromium/Puppeteer contra el servidor local, red externa bloqueada y acciones visibles del niño. La E2E SHALL soportar `MULTIPLO_STAGING_URL` para CI posterior a PR1 sin exigir staging LAN antes de PR1.

#### Scenario: La prueba negativa distingue incompatibilidad de éxito
- **DADO** una instancia B06 reproducible con una pareja incompatible y una compatible
- **CUANDO** la prueba revela primero el par incompatible y después el compatible
- **ENTONCES** comprueba que el primer intento no consume pares y que el segundo queda asociado antes de permitir continuar

#### Scenario: E2E local no usa funciones internas ni red pública
- **DADO** el servidor local y un navegador Chromium en viewport móvil y de escritorio
- **CUANDO** el executor entra por la ruta normal, navega con teclado o controles visibles y completa un grado
- **ENTONCES** registra el resultado, captura o clip del recorrido, ausencia de solicitudes a GitHub Pages y `https://api.pilopia.com`, y no invoca validadores o funciones internas para simular acciones

### Requirement: QA conserva regresiones de accesibilidad y alcance

La validación SHALL comprobar foco visible, controles equivalentes de teclado/toque/clic, ausencia de desbordamiento horizontal, texto equivalente ante audio no disponible, grados de 2/3/4 pares y aislamiento de la práctica respecto de dominio, estrellas, persistencia remota e infraestructura.

#### Scenario: B06 permanece utilizable en responsive
- **DADO** el grado inicial en viewport de 360 px y en escritorio
- **CUANDO** el niño navega, revela tarjetas incompatibles y compatibles y completa los dos pares
- **ENTONCES** no hay desbordamiento horizontal, el foco permanece identificable, los textos son legibles y el control de avance solo se habilita al terminar
