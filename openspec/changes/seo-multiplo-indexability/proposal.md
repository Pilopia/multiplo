## Why

La ruta pública de Múltiplo se sirve como HTML estático, pero carece de canonical y datos estructurados. Su información básica debería ser descubrible aunque no se ejecute el juego.

## What Changes

- Añadir metadatos SEO canónicos de Pilopia y contenido descriptivo semántico al shell HTML.
- Validar los metadatos sobre el artefacto real de GitHub Pages.
- Ejecutar las validaciones en PR sin desplegar.

## Capabilities

### New Capabilities
- `game-page-seo`: indexabilidad estática de la página pública de Múltiplo.

### Modified Capabilities
- `web-base-responsive-pwa`: la atribución visible existente usa la marca Pilopia vigente.

## Impact

`index.html`, build allowlisted de Pages, tests SEO y workflow. No cambia el gameplay, backend ni URL.
