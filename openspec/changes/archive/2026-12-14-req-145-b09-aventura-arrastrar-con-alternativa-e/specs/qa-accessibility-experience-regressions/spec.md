# Spec Delta

## ADDED Requirements

### Requirement: La QA de interacción demuestra equivalencia desde el navegador

La QA SHALL ejecutar desde la entrada normal de Aventura un caso negativo y uno
positivo de serie y agrupación usando acciones visibles del niño. SHALL
comparar arrastre con teclado y toque/clic, comprobar el mismo resultado y
registrar una captura o clip local del recorrido sin sustituir la interacción
por llamadas internas.

#### Scenario: Caso negativo y positivo de agrupación

- **DADO** un servidor local, datos sintéticos y red externa bloqueada
- **CUANDO** la prueba suelta un objeto fuera de destino, verifica que no se
  pierde y luego lo traslada a un destino válido mediante la entrada visible
- **ENTONCES** observa el rechazo sin mutación, el movimiento válido una sola
  vez, el mismo validador de los controles y conserva la captura o clip local

#### Scenario: Equivalencia de ordenar una serie

- **DADO** una serie desordenada abierta desde la ruta normal
- **CUANDO** se ordena mediante arrastre y se repite con teclado o toque/clic
- **ENTONCES** ambas rutas muestran el mismo orden final, feedback y transición
  única, incluyendo una prueba de cancelación sin cambio de estado

### Requirement: La QA verifica accesibilidad y límites del arrastre opcional

La QA SHALL comprobar en Chromium los nombres y estados visibles de los
controles alternativos, foco observable, límites de movimiento, ausencia de
overflow en 360 px y escritorio, y que las acciones esenciales siguen
operables sin arrastre. La suite SHALL aceptar `MULTIPLO_STAGING_URL` para
`e2e-staging`, sin ejecutar staging antes de PR1 ni acceder a Pages o a la API
pública.

#### Scenario: La alternativa accesible permanece disponible

- **DADO** una tarjeta de serie o agrupación en un viewport de 360 px y otro de
  escritorio
- **CUANDO** el niño navega por teclado y toque/clic sin arrastrar
- **ENTONCES** los controles tienen foco y texto observables, respetan sus
  límites, no hay desbordamiento horizontal y el resultado coincide con el
  arrastre válido

#### Scenario: Red local y staging posterior a PR1

- **DADO** que la prueba se ejecuta localmente antes de PR1 o con
  `MULTIPLO_STAGING_URL` en el workflow posterior
- **CUANDO** recorre las acciones de interacción
- **ENTONCES** usa servidor y datos sintéticos, bloquea solicitudes externas,
  no exige `http://192.168.0.194:8101` antes de PR1 y no contacta GitHub Pages
  ni `https://api.pilopia.com`
