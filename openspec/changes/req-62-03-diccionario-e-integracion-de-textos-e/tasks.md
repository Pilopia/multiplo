# Tasks

## 1. Inventario y fuentes editoriales

- [x] 1.1 Congelar el inventario de vistas y plantillas reales alcanzables después de #59, incluyendo bienvenida, continuidad, fases, ayudas, retos, recompensas, vestuario, adultos, ajustes, autenticación, PWA/offline y accesibilidad; verificar que cada entrada tenga vista, contexto, clave y parámetros y que no entren pantallas futuras.
- [x] 1.2 Auditar `index.html`, `js/app.js`, `js/i18n-inventory.js`, `js/i18n-contract.js`, `js/adventure-orchestrator.js`, `js/session-recovery.js` y consumidores relacionados; verificar con una búsqueda reproducible que no quede una fuente paralela de resolución ni una cadena alcanzable fuera del inventario.
- [x] 1.3 Crear el glosario `es-419` con términos de producto, matemática, identidad, accesibilidad y estados de error; verificar con fixtures que Múltiplo sea la marca, Fola solo el identificador técnico y `Jugar gratis` siga disponible.

## 2. Catálogo español y cobertura controlada

- [x] 2.1 Completar las entradas `es-419` del inventario real preservando variables, interpolación, plurales, `a×b = a grupos de b`, factores 1–10 y ausencia de tabla 11; verificar con pruebas de contrato y casos sintéticos de singular/plural.
- [x] 2.2 Integrar los textos en los consumidores existentes de aventura, ayudas, recompensas, vestuario, adultos, ajustes, autenticación, PWA/offline y accesibilidad; verificar el recorrido local sin claves sin traducir y con fallback textual ante audio, fuente, almacenamiento o PWA no disponibles.
- [x] 2.3 Implementar la comprobación de completitud que separa locale lógico y operativo y activa `es-419` solo sin faltantes o errores; verificar que un fixture incompleto no se habilita y que un catálogo completo sí se activa sin regresión de #59.
- [x] 2.4 Mantener estados 401/403/423/429/red, enlace exacto `https://pilopia.com/familias/`, selección adulta explícita, perfiles aislados y modo invitado; verificar mensajes en español, limpieza/espera según contrato y ausencia de reintentos agresivos.

## 3. Integración editorial de voz

- [x] 3.1 Crear la matriz versionada `vista/evento → clave → audio_id` para eventos existentes y marcar explícitamente los eventos sin audio; verificar que un evento inexistente, una clave inexistente o un ID inventado hagan fallar la validación.
- [x] 3.2 Integrar el insumo TSV mediante campos separados `id`, `texto_es_original` y `texto_es_tts_v4`, manteniendo el texto visible independiente; verificar con un fixture sintético que ninguna columna sustituya a otra.
- [x] 3.3 Registrar el acceso editorial al TSV y sus errores con URL y error exacto, manteniendo independientes las cadenas que no dependen del TSV; verificar el caso de acceso fallido sin bloquear el validador de UI.
- [x] 3.4 Conservar `audio_id` opcional, fallback textual y routing Fola existente sin importar, producir, sintetizar, transcribir o transportar MP3 ni usar TTS/STT en runtime; verificar referencias, ausencia de binarios nuevos y que la actividad continúe con audio faltante.

## 4. Responsive, accesibilidad y retiro seguro

- [x] 4.1 Validar en navegador local el recorrido `es-419` en móvil de 360 px, tablet y escritorio con foco de teclado, nombres accesibles, toque/clic y ausencia de overflow o recortes; verificar resultados observables del executor configurado.
- [x] 4.2 Migrar y retirar únicamente cadenas hardcodeadas o rutas editoriales duplicadas que queden demostrablemente sustituidas por el inventario; verificar ausencia por búsqueda y repetir las pruebas funcionales afectadas.
- [x] 4.3 Confirmar que no se modifican Pages, DNS, Cloudflare, base path, workflows, API común, otros repositorios, mini me o #11; verificar el diff limitado al Change y a los contratos/documentos afectados.

## 5. QA y evidencia de entrega

- [x] 5.1 Añadir o actualizar pruebas unitarias de contrato, cobertura, variables, plurales, glosario, matriz y estados 401/403/423/429/red con mocks, fixtures sintéticos y red externa bloqueada; verificar con los comandos declarados de `package.json` y conservar resultados.
- [x] 5.2 Añadir o actualizar E2E local del recorrido real de vistas, modo invitado, identidad, fallback, foco, responsive y locale incompleto/completo; verificar navegación del executor configurado sin URLs públicas, API real ni datos infantiles.
- [x] 5.3 Ejecutar validación oficial de OpenSpec y revisar trazabilidad contra Request #62, #59 y la secuencia FIFO; verificar que todos los requisitos tengan escenarios Gherkin en español y que la evidencia no declare despliegue ni futuros incrementos.
