# Tasks

## 1. Contratos y estado local

- [x] 1.1 Confirmar que el Change #73 está integrado y localizar los IDs, slots, anclas y eventos reales que #74 consume; verificarlo con inventario de código y trazabilidad al Request #74, sin reabrir #53, #55 completo ni #11.
- [x] 1.2 Diseñar y añadir el estado versionado de composición equipada por namespace de perfil, con validación de IDs y fallback en memoria; verificar con pruebas de recarga, dos perfiles aislados, almacenamiento corrupto y cuota/bloqueo.
- [x] 1.3 Mantener el registro de desbloqueos y estrellas de #72 como fuente separada e inmutable para el vestuario; verificar que equipar/quitar nunca altera dominio, evidencia, desbloqueos ni estrellas.

## 2. Superficie de vestuario

- [x] 2.1 Implementar el control o pantalla compacta, opcional y accesible para listar solo accesorios desbloqueados y equipar/quitar; verificar nombre accesible, foco, teclado, toque y rechazo semántico de bloqueado/desconocido/de otro perfil.
- [x] 2.2 Integrar la selección con el compositor de #73 respetando slots, anclas, orden determinista y composición válida anterior; verificar cada combinación autorizada sin deformación ni overflow en 360 px, tablet y escritorio.
- [x] 2.3 Añadir la entrada y salida del vestuario sin convertirla en paso obligatorio; verificar que un invitado sin accesorios juega y que Continuar desde cualquier celebración no abre el vestuario.

## 3. Celebración y narración

- [x] 3.1 Conectar el evento idempotente de logro nuevo con una celebración breve que conserve texto, accesorio y estado pedagógico; verificar que re-renderizar o recargar no duplica otorgamientos ni felicitaciones.
- [x] 3.2 Integrar la celebración con el reproductor local por `audio_id`/locale, mute y cancelación; verificar fixtures disponible, ausente, inválido, cambio de locale, cambio de ruta y callback tardío, siempre con texto y Continuar funcionales.
- [x] 3.3 Implementar la acción Continuar independiente de audio/animación y el fallback textual para error, silencio o almacenamiento fallido; verificar que la actividad continúa sin reintentos agresivos.

## 4. Editorial e internacionalización

- [x] 4.1 Inventariar las nuevas claves de celebración, vestuario, equipar/quitar, mute, Continuar y diagnósticos en `es-419`, `pt-BR` y `en-US`; verificar placeholders, nombres accesibles y ausencia de claves expuestas.
- [x] 4.2 Extender la matriz evento/vista/clave/`audio_id` para los eventos reales de #74 y validar el TSV de forma independiente al audio; verificar discrepancias con URL, ID, locale y error concreto, sin crear IDs, MP3 ni idiomas sustitutos.
- [x] 4.3 Añadir fixtures editoriales y de voz locales, sin recontar el lote ni importar binarios; verificar que la falta de recurso conserva texto y que la red externa permanece bloqueada.

## 5. Verificación integral y evidencia

- [x] 5.1 Añadir pruebas unitarias e integración para persistencia por perfil, equipar/quitar, aislamiento, idempotencia de celebración, mute, locale, fallback y errores de almacenamiento; verificar con los comandos declarados por el repositorio y registrar resultados reales.
- [x] 5.2 Asignar al executor configurado las comprobaciones reales de navegador local para el recorrido logro → celebración → Continuar opcional → vestuario → equipar/quitar → recarga en 360 px, tablet y escritorio; verificar foco, responsive, ausencia de overflow y red externa bloqueada.
- [x] 5.3 Ejecutar regresión proporcional del juego invitado y del dominio pedagógico, revisar que no haya cambios de infraestructura/API/Pages/workflows/base path y preparar evidencia de comandos, resultados, fixtures, faltantes y PR del issue #74; no declarar despliegue ni recursos reales comprobados.

Apply evidence: `npm test` (272 passed, 34 skipped, exit 0); `npm run test:e2e` (48 passed, exit 0); `npm run test:unit` (161 passed, exit 0). Browser checks use local fixtures, synthetic profiles, responsive 360/tablet/desktop viewports and blocked external requests. No deployment or real audio/TSV transport was claimed.
