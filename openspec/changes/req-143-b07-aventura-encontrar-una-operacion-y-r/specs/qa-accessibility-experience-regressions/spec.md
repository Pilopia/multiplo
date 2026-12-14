# Spec Delta

## ADDED Requirements

### Requirement: La QA de B07 demuestra fallo antes del éxito

La validación SHALL incluir una prueba contractual negativa que compruebe que una opción incorrecta no habilita avance y una prueba positiva para cada plantilla B07. La E2E SHALL entrar por `Jugar` o `Continuar`, usar Chromium/Puppeteer local, datos sintéticos, red externa bloqueada y acciones visibles del niño.

#### Scenario: La regresión negativa conserva la actividad
- **DADO** una actividad B07 renderizada desde la ruta normal
- **CUANDO** el navegador selecciona una opción incorrecta e intenta continuar
- **ENTONCES** observa rechazo, conserva la actividad y no avanza; después una opción válida permite un único avance

#### Scenario: Las dos plantillas completan su recorrido
- **DADO** una instancia visible de `multiplicacion-template-2` y otra de `multiplicacion-template-3`
- **CUANDO** el navegador realiza la acción incorrecta y luego la correcta en cada tarjeta
- **ENTONCES** registra ambos resultados, verifica la orientación y captura o graba el recorrido sin llamar validadores o handlers internos

### Requirement: La evidencia respeta los límites pre-PR1 y post-PR1

La suite SHALL aceptar `MULTIPLO_STAGING_URL` para la ejecución posterior al merge, pero antes de PR1 SHALL usar solo el servidor local del worktree, bloquear red externa y no solicitar GitHub Pages, `https://api.pilopia.com` ni el staging LAN. La entrega SHALL registrar SHA, comandos, resultados, viewport y evidencia visual; la ejecución real de staging queda como `POST_PR1_E2E_PENDING` hasta el SHA fusionado.

#### Scenario: La prueba local no contacta servicios públicos
- **DADO** que no está definida `MULTIPLO_STAGING_URL`
- **CUANDO** se ejecuta la E2E de B07
- **ENTONCES** usa el servidor local, Chromium y datos sintéticos, y la traza no contiene solicitudes a servicios públicos o staging LAN
