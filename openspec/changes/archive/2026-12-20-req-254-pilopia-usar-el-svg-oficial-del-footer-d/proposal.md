# Proposal

## Why

El footer de Inicio de Múltiplo muestra hoy una recreación de la marca: `assets/icons/pilopia-logo-dark.svg` contiene solo el nombre en Arial sobre una placa clara (blob Git actual `88332b51f041cf69e19216cac804be3083f7da20`), mientras el sitio institucional usa el isotipo y el wordmark claro sobre fondo oscuro. El Request #254 —piloto de un solo cambio, relacionado con #20 sin reabrirlo— exige que el footer sirva exactamente el SVG oficial del footer de Pilopia fijado a una revisión del portal, no una recreación.

## What Changes

- Sustituir el contenido de `assets/icons/pilopia-logo-dark.svg` por los bytes exactos, sin modificar, del SVG oficial del footer de Pilopia fijado a la revisión `ddaa7e73e893e65a28759b380166adc68dd5b796` del portal (`public/assets/brand/pilopia-logo-dark.svg`, blob Git `aadcb04d72b69449660b60fab32ce7e45e5ed8ee`, `viewBox="0 0 204 56"`), conservando la ruta local.
- Mantener `alt="Pilopia"` y el servicio del recurso desde el propio juego; no usar favicon, logo de cabecera, captura, SVG generado, edición de colores ni enlace remoto en tiempo de juego.
- Si la proporción intrínseca lo exige, ajustar únicamente las dimensiones intrínsecas de esa imagen en el footer (atributos `width`/`height` del `<img>`), conservando el CSS existente con `height: auto`; ningún otro elemento del footer cambia.
- Actualizar la verificación del recurso en las pruebas existentes (el digest del SVG canónico cambia) y añadir pruebas locales del cambio, sin tocar juego, traducciones, Boxio, Picas y Fijas, icono PWA ni workflows.
- Registrar evidencia local: `git hash-object assets/icons/pilopia-logo-dark.svg`, hash del cambio, ruta local servida, ausencia de solicitudes al portal y capturas del footer a 360 px y 1280 px contra localhost con red externa bloqueada.

No hay cambios incompatibles: la ruta del recurso, el nombre accesible y el contrato del footer se conservan.

## Capabilities

### New Capabilities

None. El footer ya pertenece a la capability web existente; no se introduce una capability independiente.

### Modified Capabilities

- `web-base-responsive-pwa`: el requisito del logo local canónico pasa a exigir los bytes del SVG oficial del footer de Pilopia fijado por blob, servido localmente y sin solicitudes al portal; se añade la preservación de la proporción oficial y la no alteración del resto del footer.

## Impact

- Producto: `assets/icons/pilopia-logo-dark.svg` (solo bytes) y, únicamente si hace falta corregir proporciones, los atributos intrínsecos del `<img>` del footer en `index.html`.
- Pruebas: se ajusta la aserción del digest del SVG en `tests/request-20-footer.test.js` y se añade cobertura local del Request #254; las comprobaciones de navegador se ejecutan con el Chromium configurado contra localhost y red externa bloqueada. Por corrección de revisión, la nueva prueba E2E del Change se cablea en los agregados ya declarados `test:e2e` y `test:e2e:staging` de `package.json` (sin scripts nuevos ni cambios en workflows).
- Sin cambios de API, backend, almacenamiento, métricas, PWA/manifest, traducciones, workflows, Pages, DNS, proxy, base path, publicación ni despliegue.
- Precondición de ejecución: el issue permanece `disabled`/en pausa; este Change solo planifica. Apply/Verify requieren autorización explícita y no deben ejecutarse ni encolarse antes; nada de este Change se despliega ni se publica.
- Dependencias: se conservan las invariantes del footer existentes (#20, #45); ninguna otra spec canónica cambia.
- Marco aplicable: este piloto de un solo cambio no pertenece a los incrementos A01–A06 de AI-2026-12-08; se aplican las decisiones vigentes D-PIL-01–07 y las invariantes no sustituidas, sin reabrir aprobaciones ni anticipar incrementos.
