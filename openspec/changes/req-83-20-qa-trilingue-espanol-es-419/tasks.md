# Tasks

## 1. Preparación y trazabilidad

- [x] 1.1 Confirmar que el PR de #82 está integrado y registrar SHA, candidato, dependencia FIFO y el fragmento exclusivo de #61; verificarlo con evidencia Git local y la matriz de trazabilidad, sin reabrir #53 ni ejecutar incrementos posteriores.
- [x] 1.2 Censar las vistas, eventos, fases, familias, perfiles, gestos, estados offline/mute/autoplay y recursos locales que ya existen; verificar que el censo referencia contratos existentes y no reimporta ni vuelve a contar el inventario aprobado.
- [x] 1.3 Preparar fixtures sintéticos y mocks para `es-419`, `pt-BR` y `en-US`, incluidos casos de clave/parámetro faltante, mezcla de idioma, matemática inválida, audio ausente/corrupto y fallo de red; verificar que la red externa queda bloqueada y que TSV y MP3 permanecen independientes.

## 2. QA automatizable del contrato trilingüe

- [x] 2.1 Implementar o ajustar las comprobaciones de claves, parámetros, locale activo, `lang`, pluralización y textos infantiles para las vistas reales; verificar los escenarios de recorrido sin claves ausentes ni cadenas mezcladas y con cobertura simultánea de los tres locales.
- [x] 2.2 Implementar o ajustar las comprobaciones de matemática y de familias, fases, perfiles y gestos del recorrido es-419; verificar semántica `a×b`, factores/tablas vigentes, aislamiento de perfiles y continuidad del invitado con datos sintéticos.
- [x] 2.3 Ejecutar las pruebas unitarias pertinentes de i18n, editorial, manifiesto, audio y QA; registrar comandos, versión del entorno, fixtures, conteos y código de salida, sin afirmar suites no ejecutadas.

## 3. QA navegador y accesibilidad

- [x] 3.1 Asignar al ejecutor Chromium local las comprobaciones E2E del recorrido, con red externa bloqueada, en 360 px, tablet y escritorio; verificar overflow, foco, orden, controles visibles, teclado, toque simulado y continuidad de cada fase con evidencia observable.
- [x] 3.2 Verificar nombres/estados accesibles y alternativa funcional sin depender solo de color, movimiento, audio, arrastre o precisión fina; registrar por separado cualquier validación de lector o dispositivo físico no disponible en el entorno.
- [x] 3.3 Verificar offline, mute y autoplay, incluido el respeto del gesto explícito y la ausencia de reintentos agresivos; comprobar que el juego invitado sigue funcional y que toda limitación queda en el dictamen.

## 4. Audio local y diagnóstico

- [x] 4.1 Validar únicamente los manifiestos, fixtures y archivos locales ya importados para `audio_id`, locale, error y fallback en `es-419`, `pt-BR` y `en-US`; delegar hash, bytes, formato y decodificación a #75–78 y verificar que no se descargan, producen, sintetizan, transcriben, reimportan ni reauditan los 1.923 MP3.
- [x] 4.2 Ejecutar casos negativos de clip ausente, URL inválida, corrupción, rechazo de reproducción y fallo de red; verificar texto español equivalente, continuidad, no sustitución de locale y diagnóstico con URL cuando exista, ID, locale y error.
- [x] 4.3 Separar en la evidencia cualquier resultado del TSV editorial de cualquier resultado MP3 y limitar las comprobaciones de transporte/integridad de MP3 a los incrementos #75–78; verificar que no se navega a Drive, API pública o sitios externos.

## 5. Regresión, dictamen y entrega

- [x] 5.1 Ejecutar las regresiones pertinentes declaradas en `package.json`, incluyendo unitarias y E2E específicas de QA, i18n, editorial, audio, offline y aventura; verificar que cada resultado real queda registrado con comando, salida y bloqueo concreto.
- [x] 5.2 Comparar pruebas históricas de rondas fijas o inventario con la cobertura vigente y documentar sustituciones equivalentes; verificar que no se borra cobertura sin reemplazo ni se declara el issue original completo.
- [x] 5.3 Generar el dictamen español APTO, NO APTO o bloqueo; verificar que APTO exige cobertura efectiva, que NO APTO enumera defectos concretos y que ningún resultado se presenta como certificación de producción, aprendizaje, transporte real o trabajo no realizado.
- [x] 5.4 Preparar el PR de #83 con trazabilidad al Request, evidencia reproducible, capturas/trazas locales y lista de pendientes; verificar que solo se actualizan contratos afectados y que no hay cambios en infraestructura, publicación, API, otros repositorios, mini me o despliegue.
