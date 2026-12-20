# Design

## Context

Estado actual relevante (ver `proposal.md` — Why para la motivación):

- `index.html` renderiza en el footer `<img src="assets/icons/pilopia-logo-dark.svg" alt="Pilopia" width="144" height="40">` dentro de `.footer-brand`.
- `css/styles.css` fija `.footer-brand img { display: block; width: min(144px, 45vw); height: auto; }` y el fondo del footer `#1E1B18`.
- El recurso actual es una recreación (nombre en Arial sobre placa clara, `viewBox="0 0 288 80"`, blob Git `88332b51f041cf69e19216cac804be3083f7da20`); `tests/request-20-footer.test.js` fija su digest SHA-256 anterior y comprueba que no contenga `href`/`src` remotos.
- Las pruebas de navegador existentes del footer usan `puppeteer-core` con `chromeExecutablePath()`, que resuelve `CHROME_BIN`, `PUPPETEER_EXECUTABLE_PATH` o un Chrome del sistema; en este entorno existe `/usr/bin/google-chrome`, de modo que las pruebas de navegador son ejecutables sin configurar variables adicionales.
- `npm run build:pages` ejecuta `scripts/build-pages-artifact.mjs`, que delega en `buildPagesArtifact` de `scripts/static-audio-artifact-packaging.mjs`; esa función copia `assets/**` con extensión `.svg`, `.wav` o `.json` hacia `dist/pages`, por lo que el recurso sustituido viaja en el artefacto sin cambiar configuración.
- Observación de entorno registrada durante Propose: el digest SHA-256 actual del recurso (`21338f00a8354cec5bc9cdde0d171b61ca3ae6e15f522c74dc3d84584a3abe1a`) coincide con la aserción vigente de `tests/request-20-footer.test.js`, y no existe copia local del portal `Pilopia/pilopia.github.io` en la máquina (verificado en el sistema de archivos local). La falta de resolución DNS de `raw.githubusercontent.com` quedó anotada en la preparación del Change y no se repitió, porque las validaciones de Múltiplo no realizan llamadas remotas; en todo caso, los bytes oficiales fijados no son obtenibles aquí sin un canal autorizado.

- Línea base de pruebas observada en el árbol del worktree (sin cambios de producto de este Change): `node --test tests/request-20-footer.test.js` termina con 1 de 3 pruebas en fallo y `node --test tests/request-45-branding.test.js` con 1 de 2 en fallo, por aserciones sobre el marcado del footer ajenas al recurso de marca (la propiedad `© <span id="copyright-year"></span> Pilopia. Todos los derechos reservados.` frente al `<span id="footer-rights-text" data-i18n="footer.rights">` vigente, y el conteo de la atribución). Ese estado previo se registra y se compara; repararlo no pertenece a este issue.

Restricciones: los bytes del archivo deben coincidir con la fuente oficial fijada; nada remoto puede ocurrir en tiempo de juego; no se modifican otros elementos del footer, el icono PWA, el juego, las traducciones, Boxio, Picas y Fijas ni workflows; el issue está en pausa (`disabled`), por lo que este Change solo planifica y no autoriza Apply/Verify ni despliegue.

## Goals / Non-Goals

**Goals:**

- Instalar los bytes oficiales y demostrar la identidad por hash, no por parecido visual.
- Mantener intacto el contrato del footer (ruta, `alt`, textos, enlaces, orden, superficies visibles) salvo la imagen de marca.
- Producir evidencia local reproducible por el ejecutor configurado: hash del recurso, ruta servida, ausencia de solicitudes al portal y capturas a 360 px y 1280 px con red externa bloqueada.
- Ajustar, solo si hace falta, las dimensiones intrínsecas de esa imagen, conservando `height: auto`.

**Non-Goals:**

- No reintroducir la recreación, el favicon, el logo de cabecera, una captura, un SVG generado, una edición de colores ni un enlace remoto en tiempo de juego.
- No cambiar el resto del footer, el icono PWA, el manifiesto, el juego, las traducciones, Boxio, Picas y Fijas, los workflows, la infraestructura, Pages, DNS, proxy ni base path.
- No añadir scripts npm nuevos ni tocar workflows, infraestructura, Pages, DNS, proxy ni base path; no desplegar ni publicar; no reabrir #20. El cableado de la nueva prueba E2E del Change en los agregados ya declarados `test:e2e` y `test:e2e:staging` (corrección de revisión) no crea scripts ni modifica workflows.

## Decisions

1. **Identidad por hash, no por inspección visual.** Los bytes se obtienen de la fuente fijada (`https://raw.githubusercontent.com/Pilopia/pilopia.github.io/ddaa7e73e893e65a28759b380166adc68dd5b796/public/assets/brand/pilopia-logo-dark.svg`) y solo se aceptan si el blob Git del archivo instalado es `aadcb04d72b69449660b60fab32ce7e45e5ed8ee`. Alternativa rechazada: reescalar, regenerar o aproximar visualmente el SVG local, porque no satisface el criterio de bytes y reintroduce deriva de marca.

2. **Copia de una sola vez, fuera del runtime.** La obtención del archivo fuente ocurre en la preparación de Apply; el juego sigue sirviendo `assets/icons/pilopia-logo-dark.svg` desde su propio paquete. Si el entorno no permite obtener esos bytes o el hash no coincide, el Change se detiene y registra el hecho: no se sustituye por una recreación ni por una variante aproximada, y no se declara cumplido el criterio.

3. **Ajuste mínimo de proporción.** Si la caja renderizada no respeta `204:56`, solo se ajustan los atributos intrínsecos `width`/`height` del `<img>` del footer; el CSS conserva `width: min(144px, 45vw)` y `height: auto`. Se rechaza tocar `.footer-brand`, el layout, el fondo, la firma o la navegación. La comprobación se hace en navegador sobre la caja renderizada (`getBoundingClientRect()`), exigiendo que su razón ancho/alto coincida con `204:56` y que no haya recorte ni desbordamiento horizontal; la lectura de atributos no se acepta como evidencia y `naturalWidth`/`naturalHeight` solo se usan como señal complementaria, porque un SVG que declara únicamente `viewBox` puede no exponer tamaño intrínseco en el navegador.

4. **Actualizar la verificación existente en lugar de debilitarla.** `tests/request-20-footer.test.js` fija hoy el digest del SVG anterior; se actualiza al digest real del archivo oficial instalado (calculado en Apply, no pre-declarado) conservando las guardas de recurso local y de ausencia de `href`/`src` remotos. Si alguna aserción existente sobre el contenido dejara de corresponder al archivo oficial, se ajusta esa aserción documentando el hecho real, sin debilitar el contrato ni reintroducir solicitudes remotas. La línea base de esas suites ya está en rojo por aserciones ajenas al logo: este Change no las corrige (el issue prohíbe cambiar otros elementos del footer y las traducciones) ni las debilita, y la verificación compara el estado previo y posterior atribuyendo cada fallo.

5. **Evidencia de navegador ejecutada por el ejecutor configurado.** Las comprobaciones de UI se implementan con `puppeteer-core` y el Chromium configurado (`CHROME_BIN` apuntando al binario disponible), servidor estático en `127.0.0.1`, interceptación que aborta toda solicitud que no sea local, capturas del footer a 360 px y 1280 px y aserción de que no se solicita `pilopia.com`. No se navega a sitios públicos ni se usa staging; la validación en dispositivo físico, si se requiere, queda como seguimiento posterior y no bloquea el trabajo automatizable.

6. **Reutilizar los agregados declarados, sin scripts ni workflows nuevos.** Se reutilizan las suites declaradas (`npm run test`, `npm run test:e2e`, `npm run test:e2e:staging`) y la ejecución dirigida `node --test` sobre las pruebas del Change; el issue prohíbe tocar workflows y no se crea ningún script npm nuevo. Corrección de revisión incorporada en Apply: la nueva prueba E2E del Change queda cableada en `test:e2e` y en `test:e2e:staging` (único cambio en `package.json`: un token de archivo añadido a cada agregado ya declarado). Esa prueba valida el paquete del candidato con su propio servidor estático en `127.0.0.1` y la red externa abortada, también cuando `MULTIPLO_STAGING_URL` está definida: no navega a staging ni a sitios públicos.

7. **Alcance de archivos cerrado.** Producto: `assets/icons/pilopia-logo-dark.svg` (bytes) e `index.html` (solo atributos intrínsecos de esa imagen si procede). Pruebas: `tests/` del Change, la aserción del digest en `tests/request-20-footer.test.js` y, por la corrección de revisión, `package.json` (solo los dos tokens de la prueba E2E del Change en los agregados declarados). El artefacto se comprueba localmente con `npm run build:pages` sin desplegar.

## Risks / Trade-offs

- **[Riesgo]** El entorno de Apply podría no permitir obtener los bytes oficiales. → **Mitigación:** detenerse y reportar; la aceptación es por hash y nunca por sustitución con recreación, captura, favicon o SVG generado.
- **[Riesgo]** Las dimensiones intrínsecas actuales (`144×40`, razón 3.6) no coinciden con `204:56` (≈3.64): con `height: auto` la caja renderizada sigue la razón de esos atributos, de modo que el SVG oficial quedaría encajado con bandas transparentes en lugar de ocupar exactamente su proporción. → **Mitigación:** ajustar solo esos atributos a un par proporcional a `204:56` y comprobar la razón real de la caja renderizada en navegador a 360 px y 1280 px.
- **[Riesgo]** Aserciones existentes sobre el contenido del SVG (digest y texto literal esperado) pueden fallar con el archivo oficial. → **Mitigación:** actualizar solo lo que el archivo real justifica, registrar el digest observado y conservar las guardas de recurso local y de ausencia de referencias remotas.
- **[Riesgo]** El logo oficial está pensado para fondo oscuro y una edición de color o de fondo rompería la identidad. → **Mitigación:** prohibido editar colores; se conserva el fondo `#1E1B18` y se comprueba en las capturas.
- **[Riesgo]** Un diff amplio podría tocar el footer, la PWA, las traducciones o el juego. → **Mitigación:** alcance de archivos cerrado, revisión explícita del diff y regresiones declaradas antes de Verify.
- **[Riesgo]** Las suites del footer que se tocan ya fallan en la línea base por aserciones ajenas al logo, y un Apply podría declarar verde lo que no lo está o absorber arreglos fuera de alcance. → **Mitigación:** registrar el estado previo y posterior con los mismos comandos, atribuir cada fallo, no debilitar ni corregir aquí las aserciones ajenas al logo y elevar su reparación como seguimiento separado.

## Migration Plan

No hay migración de datos ni cambio de contratos. Con autorización explícita, Apply instala el archivo, ajusta si procede los atributos intrínsecos de la imagen del footer, actualiza las pruebas y registra la evidencia local; Verify repite las comprobaciones de hash, navegador local y suites declaradas. El rollback consiste en revertir el commit del Change: no hay datos, claves, rutas ni recursos históricos que limpiar. Nada se despliega ni se publica.

## Open Questions

Ninguna que cambie specs, enfoque o tareas: el issue fija fuente, blob, ruta, `alt` y alcance. El digest SHA-256 del archivo oficial y el par de dimensiones intrínsecas definitivo se determinan en Apply a partir de los bytes realmente instalados, sin pre-declararlos aquí como evidencia.
