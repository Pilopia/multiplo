# Spec Delta

## ADDED Requirements

### Requirement: La QA verifica producto obligatorio fuera del índice inicial y la regresión negativa

La cobertura SHALL recorrer la entrada normal de aventura en un navegador local con red externa bloqueada y datos sintéticos. SHALL comprobar una actividad de producto en Entrenamiento y otra en Cierre mediante interacción visible, incluyendo fallo, reintento, acierto, avance único y limpieza de feedback; SHALL comprobar además que un ítem de otra familia no es adaptado como multiplicación ni contabilizado como acierto.

#### Scenario: E2E resuelve producto en Entrenamiento y Cierre

- **DADO** un plan sintético con actividades obligatorias de producto en Entrenamiento y Cierre
- **CUANDO** el niño interactúa con la interfaz, falla, reintenta, acierta y continúa en cada actividad
- **ENTONCES** cada fallo conserva la actividad, cada acierto habilita el avance, cada transición ocurre una sola vez y el feedback anterior no aparece en la tarjeta siguiente

#### Scenario: E2E conserva una familia no soportada

- **DADO** un plan sintético con un ítem obligatorio de otra familia
- **CUANDO** el niño carga ese ítem desde la ruta normal
- **ENTONCES** la interfaz conserva su mecánica, no muestra una multiplicación y la traza no registra un acierto del adaptador de producto

#### Scenario: La evidencia pre-PR1 no usa servicios públicos

- **DADO** que se ejecuta la suite antes de fusionar PR1
- **CUANDO** el navegador recorre los escenarios de A02
- **ENTONCES** usa el servidor local del worktree, Chromium/Puppeteer y datos sintéticos, bloquea la red externa y no solicita GitHub Pages, `https://api.pilopia.com` ni el staging LAN; `MULTIPLO_STAGING_URL` solo queda disponible para la ejecución posterior al merge
