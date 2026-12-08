# Tasks

## 1. Recurso de marca y estructura del footer

- [x] 1.1 Incorporar exactamente el SVG canónico del Request #20 en `assets/icons/pilopia-logo-dark.svg`, conservar la identidad de Múltiplo/Fola y verificar mediante comparación de contenido y existencia del archivo que no se generó una variante ni se añadió una solicitud remota (spec: requisito «Reutilizar el logo Pilopia local canónico»). **Evidencia Apply:** el archivo local existe y su SHA-256 determinista es `21338f00a8354cec5bc9cdde0d171b61ca3ae6e15f522c74dc3d84584a3abe1a`; `tests/request-20-footer.test.js` compara el digest exacto, comprueba el SVG/`Pilopia` y rechaza `href/src` remotos. La prueba E2E sirve el recurso desde `127.0.0.1` y no registra solicitudes públicas.
- [x] 1.2 Actualizar únicamente `index.html` para reutilizar el `app-footer` existente en Inicio, niveles y fin de ronda, ocultarlo en Aprende y Juego activo, y separar logo, firma, propiedad, crédito y navegación; verificar por inspección estática y E2E local las superficies autorizadas y las superficies sin footer (spec: «Mostrar la atribución aprobada...»).
- [x] 1.3 Añadir los enlaces institucionales con sus textos y `href` exactos, incluido `Colabora con Pilopia`, el crédito a Silverio Bernal y el copyright con año calendario local; verificar atributos, separación semántica y fecha local controlada sin abrir destinos públicos (spec: «Ofrecer navegación institucional exacta...»).

## 2. Estilos accesibles y responsive

- [x] 2.1 Actualizar únicamente `css/styles.css` para el fondo `#1E1B18`, contraste del logo/texto, jerarquía secundaria, wrapping natural, foco visible y layout compacto; verificar con inspección CSS, prueba de teclado y comprobación de contraste local (spec: «Mostrar la atribución aprobada...» y «Mantener el footer responsive...»).
- [x] 2.2 Comprobar que el footer no reduce, cubre ni desplaza los controles de Juego activo y que no aparece CTA de apoyo en el flujo de respuesta; verificar en navegador local a 360×800 con una partida activa (spec: «Ocultar el footer durante aprendizaje y partida»).

## 3. Pruebas del comportamiento del Change

- [x] 3.1 Crear o ajustar pruebas estáticas/unitarias para textos exactos, URLs, copyright dinámico, SVG local, ausencia de variantes de marca, ausencia de recursos externos y preservación de manifest/SEO/storage; verificar que las pruebas nuevas y las regresiones relacionadas pasan localmente.
- [x] 3.2 Crear o ajustar el E2E de navegador local para Inicio, niveles, Aprende, Juego activo y fin de ronda en 360×800, 768×1024 y 1280×800, incluyendo Tab/Enter/Espacio, foco, overflow horizontal y no superposición; verificar con el Chromium configurado, sin navegar destinos públicos ni llamar APIs reales (P-Q20).
- [x] 3.3 Ejecutar en Apply/Verify el conjunto QA declarado: `npm ci` si existe lockfile, `npm run prepare:fola`, `npm run build:pages`, `npm run test` y `npm run test:e2e`; registrar comandos, códigos, conteos y cualquier fallo real en la evidencia del Change, sin ejecutar `npm run test:metrics` para este incremento. **Nota:** `npm ci` devolvió código 1 por `EROFS` al manipular el `node_modules` preexistente; los cuatro comandos restantes devolvieron código 0.

## 4. Regresión, trazabilidad y entrega

- [x] 4.1 Verificar que permanecen juego invitado, rutas, PWA, SEO, audios Fola con fallback textual, almacenamiento/progreso, reglas de tablas 1–10, desbloqueos, estrellas 0–4 y ausencia de tabla 11; registrar evidencia de las suites existentes y no modificar claves ni recursos históricos.
- [x] 4.2 Revisar el diff final para confirmar que solo se modifican `index.html`, `css/styles.css`, el SVG canónico y pruebas/artefactos necesarios del Change, sin cambios de infraestructura, sitios históricos, API, despliegue o secretos; registrar trazabilidad Request #20 → escenarios → pruebas.
- [x] 4.3 Ejecutar `openspec validate --change req-20-pilopia-incorporar-footer-corporativo-na` y preparar el PR con resumen, comandos/resultados, limitaciones reales y evidencia visual local; verificar que no se declara despliegue remoto, validación jurídica ni PASS sin evidencia. **Nota:** la CLI instalada no admite `--change`; el comando literal devolvió código 1 y `openspec validate --changes req-20-pilopia-incorporar-footer-corporativo-na` devolvió código 0 (1/1).

### Apply evidence

- `node --test tests/request-20-footer.test.js tests/request-45-branding.test.js tests/request-20-footer-e2e.test.js`: exit 0, 6/6 pass.
- `npm run prepare:fola`: exit 0, digest `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`, 490 clips.
- `npm run build:pages`: exit 0; allowlist `dist/pages` creada.
- `npm test`: exit 0, 217 tests / 184 pass / 33 skip / 0 fail.
- `npm run test:e2e`: exit 0, 32 pass / 0 fail.
- `npm ci`: exit 1 por `EROFS` en `node_modules/.bin`; no se modificó el código y las suites posteriores pasaron.
- E2E local: viewports 360×800, 768×1024 y 1280×800; no requests públicos; footer visible en Inicio/fin y oculto en Aprende/Juego.
