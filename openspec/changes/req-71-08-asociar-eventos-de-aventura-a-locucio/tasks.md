# Tasks

## 1. Inventario y fuentes editoriales

- [x] 1.1 Auditar los emisores y consumidores reales posteriores a #70 para congelar los eventos de saludo, regreso, fase, plantilla de #52, pista, acierto, error, estrategia, reto, omisión y cierre; verificar que cada evento tenga una procedencia observable y que no entren logros/recompensas de #74 ni eventos futuros.
- [x] 1.2 Revisar los contratos de #53 y las rutas existentes de i18n, catálogo editorial y narración; verificar por búsqueda reproducible que la matriz reutiliza una sola resolución y no crea un mapa de audio paralelo en runtime.
- [x] 1.3 Preparar fixtures sintéticos de las filas válidas, faltantes y no asociadas para los tres locales contractuales; verificar que el fixture conserva `id`, texto visible/equivalente, contexto, locale y estado en campos independientes.

## 2. Matriz y validación de asociaciones

- [x] 2.1 Crear la matriz versionada con evento, plantilla, locale, ID canónico, texto, contexto y estado para los eventos inventariados; verificar una exportación estable contra el escenario de mapeo de `editorial-voice-mapping`.
- [x] 2.2 Implementar o extender la validación de resolución contra los contratos reales y el fixture TSV; verificar IDs válidos, locales exigibles, equivalencia textual y rechazo de eventos, plantillas o IDs inventados sin alterar el texto de UI.
- [x] 2.3 Implementar el registro de discrepancias con evento, ID, locale, texto y error concreto; verificar por pruebas unitarias los casos de ID ausente, ID no asociado, locale incompatible, texto faltante y fallo de acceso al TSV con URL exacta.
- [x] 2.4 Registrar la forma de extensión optativa para eventos futuros de logros y recompensas sin añadir filas ni comportamiento de #74; verificar que la validación no exige esos eventos y que no se declaran implementados.

## 3. Fallback, consumidores y retiro limitado

- [x] 3.1 Integrar las asociaciones resolubles en los consumidores de eventos existentes y conservar `audio_id` opcional, texto equivalente, navegación y modo invitado; verificar con mocks que una discrepancia o audio ausente no bloquea la actividad ni dispara reintentos agresivos.
- [x] 3.2 Confirmar que el mapeo no descarga, reproduce, importa, produce, sintetiza, transcribe ni transporta MP3 y que #75–78 conserva la comprobación de transporte/integridad; verificar solicitudes de red y ausencia de binarios nuevos en QA local.
- [x] 3.3 Auditar el fragmento correspondiente de #54 y retirar solo duplicaciones demostrablemente sustituidas por la matriz; verificar por búsqueda de ausencia y repetir las pruebas funcionales afectadas, conservando referencias históricas y sin reabrir #53.

## 4. QA local, accesibilidad y evidencia

- [x] 4.1 Añadir o actualizar pruebas unitarias de matriz, contratos, discrepancias, TSV, locales, fallback y extensión usando datos sintéticos y red bloqueada; verificar con los comandos declarados de `package.json` y conservar resultados reales.
- [x] 4.2 Asignar al executor configurado las comprobaciones browser E2E del flujo real con evento válido, discrepancia, audio faltante, texto equivalente, teclado/toque/clic y viewports 360 px, tablet y escritorio; verificar navegación observable sin URLs públicas, API real ni datos infantiles.
- [x] 4.3 Ejecutar `openspec validate --change "req-71-08-asociar-eventos-de-aventura-a-locucio" --strict` y corregir cualquier fallo de estructura, escenarios Gherkin, delta o trazabilidad; registrar el resultado exacto.
- [x] 4.4 Revisar el diff contra Request #71, `docs/ADVENTURE_EXPERIENCE.md`, `docs/TRACEABILITY.md`, el predecesor #70 y la Definition of Done; verificar que solo quedan cambios del issue, un PR preparado, ningún despliegue y ninguna afirmación de futuros incrementos completados.
