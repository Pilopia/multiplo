# Tasks

## 1. Inventario y fuentes editoriales

- [x] 1.1 Congelar el inventario de vistas y plantillas reales de #62 y derivar las entradas `pt-BR` con clave, contexto, parámetros, plural y estado de cobertura; verificar que no entren pantallas de #68, narración u otros incrementos.
- [x] 1.2 Auditar `js/i18n-contract.js`, `js/i18n-inventory.js`, `js/app.js`, `js/fola-catalog.js`, `js/fola-adventure-text.js`, `js/star-guide.js` y los consumidores de #62; verificar por búsqueda que no se cree una segunda fuente de resolución ni queden cadenas alcanzables fuera del inventario.
- [x] 1.3 Crear el glosario `pt-BR` con lenguaje infantil natural, `tabuada`, `vezes`, Múltiplo como marca y Fola solo como identificador técnico; verificar con fixture editorial que no se invierta `a × b = a grupos de b`, no aparezca tabla 11 y se conserve `Jugar gratis`/su equivalente portugués.

## 2. Catálogo y activación controlada de PT

- [x] 2.1 Completar las entradas portuguesas para bienvenida, continuidad, fases, ayudas, retos, recompensas, vestuario, adultos, ajustes, autenticación, PWA/offline y accesibilidad; verificar placeholders, factores 1–10, plurales y mensajes 401/403/423/429/red con pruebas unitarias.
- [x] 2.2 Integrar `pt-BR` en los consumidores existentes y preservar el fallback textual, el enlace exacto `https://pilopia.com/familias/`, la selección adulta explícita, el juego invitado y los perfiles aislados; verificar regresiones del contrato i18n y del selector.
- [x] 2.3 Implementar o extender la comprobación de completitud para activar PT solo sin faltantes, errores o mezcla de idiomas; verificar con fixtures incompletos y completos que el locale lógico se conserva, el operativo no cambia prematuramente y PT se activa únicamente al cerrar cobertura.
- [x] 2.4 Verificar que `en-US`, fases posteriores y locales no asignados permanecen como fixtures de contrato y no se habilitan ni bloquean este delta; comprobar la secuencia FIFO `#53 → #58 → #59 → #62 → #67 → #68` sin reabrir #53 o #11.

## 3. TSV, glosario y matriz de eventos

- [x] 3.1 Crear la matriz versionada `vista/evento → clave → audio_id` para eventos portugueses ya existentes y marcar explícitamente los que no tienen audio; verificar que eventos, claves o IDs inexistentes hagan fallar la validación.
- [x] 3.2 Integrar el fixture/mock del TSV canónico con columnas independientes `id`, `pt_BR` y `texto_pt_BR_tts_v4`; verificar que UI, texto editorial y guion TTS no se sustituyan entre sí.
- [x] 3.3 Registrar los fallos de acceso editorial como URL/ID/locale/error exactos y mantener validables las cadenas no dependientes; verificar el caso de TSV inaccesible sin llamadas públicas durante QA.
- [x] 3.4 Mantener `audio_id` opcional, fallback textual y routing existente sin importar, producir, sintetizar, transcribir o transportar MP3 ni usar TTS/STT en runtime; verificar ausencia de binarios ficticios y continuidad de la actividad con audio faltante.

## 4. Progreso, responsive, accesibilidad y retiro seguro

- [x] 4.1 Verificar el cambio ES → PT → ES sobre progreso, checkpoint, sesión, evidencia, semilla, namespace y perfil sintéticos; comprobar que solo cambia la presentación y que no se duplica ni pierde progreso.
- [x] 4.2 Migrar y retirar únicamente textos hardcodeados o rutas editoriales duplicadas sustituidas demostrablemente por el catálogo PT; verificar ausencia por búsqueda y repetir las pruebas funcionales afectadas.
- [x] 4.3 Asignar al executor configurado las comprobaciones browser E2E del recorrido real en 360 px, tablet y escritorio, con textos largos, teclado, foco, nombres accesibles, toque/clic y overflow; verificar resultados observables y no delegar navegación o viewports al operador/human validation.
- [x] 4.4 Verificar fallback textual cuando falte audio, fuente, almacenamiento o instalación PWA, manteniendo navegación y juego funcionales; comprobar que no se modifica infraestructura, Pages, DNS, Cloudflare, base path, workflows, API común, otros repositorios o mini me.

## 5. QA local y cierre del Change

- [x] 5.1 Añadir o actualizar pruebas unitarias de contrato, cobertura, glosario, pluralización, matemática, matriz, TSV, locale incompleto/completo, identidad y errores 401/403/423/429/red con mocks y datos sintéticos; verificar con el comando declarado pertinente de `package.json` sin red externa.
- [x] 5.2 Añadir o actualizar E2E local del recorrido portugués, invitado, selector, continuidad de progreso, fallback, foco, responsive y textos largos; verificar con el executor configurado sin URLs públicas, API real ni datos infantiles.
- [x] 5.3 Ejecutar `openspec validate --change "req-67-04-diccionario-e-integracion-de-textos-p" --strict` y corregir estructura, escenarios Gherkin, trazabilidad y dependencias; conservar evidencia real del comando y resultado.
- [x] 5.4 Revisar el diff final contra Request #67, el predecesor #62, `docs/TRACEABILITY.md` y la Definition of Done; verificar que solo queda el Change OpenSpec y los recursos/tests/docs necesarios, sin declarar despliegue ni futuros incrementos completados, y preparar el PR del issue.
