# Tasks

## 1. Estado y adaptación de la actividad

- [x] 1.1 Inventariar escritores, lectores y rutas actuales de errores consecutivos, pistas y representaciones en Aventura y retirar dentro de este Change cualquier detección duplicada que pueda producir ofertas múltiples; verificar con una prueba de regresión de unidad que el contador y la ayuda son propios de cada actividad.
- [x] 1.2 Implementar el estado compatible de C02 para contador consecutivo, pista usada y oferta de alternativa, con reinicio al cambiar de ejercicio y tolerancia a checkpoints anteriores; verificar con pruebas unitarias de dos errores, rechazo de ayuda, cambio de ejercicio y recarga.
- [x] 1.3 Conectar la secuencia determinista pista → fallo posterior → representación más fácil al validador de cada actividad obligatoria; verificar que el objetivo permanece igual, que no se modifica nivel persistente, estrellas, desbloqueos ni historial clásico y que el resultado asistido no alimenta dominio autónomo.

## 2. Interfaz, catálogo y accesibilidad

- [x] 2.1 Añadir las claves y textos españoles visibles para ofrecer pista y alternativa más fácil, sin revelar directamente la respuesta y con lenguaje positivo; verificar cobertura del catálogo, ausencia de solución en la pista y fallback cuando falta audio.
- [x] 2.2 Exponer las ofertas como acciones voluntarias accesibles por teclado, toque y clic, conservando el ejercicio si se rechazan; verificar foco, nombres accesibles, región de estado y uso a 360 px sin overflow.
- [x] 2.3 Conectar la guía de audio únicamente con recursos aprobados y de forma cancelable/no bloqueante; verificar en modo silenciado, clip ausente y reproducción fallida que texto, navegación y evaluación permanecen intactos.

## 3. Pruebas unitarias y de contrato

- [x] 3.1 Añadir pruebas de contrato para la secuencia completa y sus límites: dos errores habilitan solo pista, fallo posterior tras usarla habilita alternativa, fallo sin usar pista no salta a alternativa y un nuevo ejercicio reinicia el contador; verificar que pasan con semilla y snapshot reproducibles.
- [x] 3.2 Añadir una prueba negativa que reproduzca el avance o la ausencia de ayuda permitida por la línea base y confirmar que falla antes de la implementación; después verificar que la misma regresión pasa como protección del nuevo contrato.
- [x] 3.3 Ejecutar las pruebas unitarias y de contrato declaradas por el proyecto, registrar comandos, SHA y resultados, y conservar cualquier bloqueo concreto sin afirmar cobertura no ejecutada. (El bloqueo de `npm test` queda registrado en `apply-evidence.md`.)

## 4. E2E local y evidencia

- [x] 4.1 Añadir/ajustar el E2E de Chromium/Puppeteer para entrar por `Jugar`, provocar dos errores mediante controles visibles, usar la pista, provocar el fallo posterior y elegir la alternativa; verificar que no llama funciones internas para sustituir acciones del niño.
- [x] 4.2 Ejecutar el E2E local con servidor del worktree, datos sintéticos y red externa bloqueada; verificar ausencia de solicitudes a GitHub Pages y `https://api.pilopia.com`, y adjuntar capturas o clip de Inicio, pista, alternativa y continuidad.
- [x] 4.3 Hacer que el E2E acepte `MULTIPLO_STAGING_URL` como base opcional para CI posterior a PR1 y que sin esa variable use únicamente el servidor local; verificar que no exige ni ejecuta `192.168.0.194:8101` antes de PR1 ni introduce cambios de infraestructura.
- [x] 4.4 Ejecutar la matriz proporcional de regresión responsive/accesibilidad y fallback de voz junto con el recorrido positivo; verificar que el resultado asistido queda separado de dominio autónomo y que la evidencia incluye comandos, resultado, semilla, solicitudes bloqueadas, SHA y revisión independiente preparada para Verify.
