# Proposal

## Why

Múltiplo necesita una identidad institucional coherente en sus superficies de navegación sin diluir la identidad del juego ni interrumpir una partida activa. El issue #20 es el incremento FIFO autorizado para incorporar el footer de Pilopia, sus enlaces institucionales y el crédito de desarrollo, manteniendo el frontend autónomo y la navegación voluntaria.

## What Changes

- Incorporar un footer corporativo compacto y responsive en Inicio, niveles y fin de ronda; mantenerlo ausente en Aprende y Juego activo.
- Reutilizar localmente el SVG canónico como `assets/icons/pilopia-logo-dark.svg`, sobre fondo `#1E1B18`, con texto claro, firma «Juegos hechos con cariño.» y separación semántica entre propiedad y crédito.
- Añadir los enlaces exactos a `https://pilopia.com/`, `https://pilopia.com/apoyanos/`, `https://pilopia.com/privacidad/` y `https://pilopia.com/terminos/`, sin abrir destinos automáticamente ni integrar servicios externos.
- Mostrar «Desarrollado por Silverio Bernal» enlazado a `https://www.silverman.pro/` separado de «© {año calendario local} Pilopia. Todos los derechos reservados.».
- Actualizar únicamente `index.html`, `css/styles.css` y el SVG local autorizado, conservando juego invitado, rutas, PWA, SEO, almacenamiento, audio, reglas y allowlist de build.
- Mantener contraste, foco visible, legibilidad y ausencia de overflow o superposición en 360×800, 768×1024 y 1280×800; no mostrar CTA de apoyo durante la partida.
- Verificar regresiones del juego, navegación, voz con fallback, progreso y reglas matemáticas con QA local y navegador local; no ejecutar métricas, despliegue ni navegación pública.

## Capabilities

### New Capabilities

<!-- No se introduce una capability independiente: el footer es una evolución de la capability web existente. -->

### Modified Capabilities

- `web-base-responsive-pwa`: ampliar el footer existente con la identidad Pilopia, navegación institucional, copyright dinámico y crédito de desarrollo, conservando sus escenarios históricos y las invariantes responsive/accesibles.

## Impact

- Archivos de producto autorizados: `index.html`, `css/styles.css` y `assets/icons/pilopia-logo-dark.svg`.
- Pruebas unitarias/estáticas y E2E local del footer, enlaces exactos, logo local, superficies visibles/ocultas, responsive, teclado/foco, contraste y ausencia de scroll horizontal; las pruebas de UI se ejecutarán en Apply/Verify mediante el navegador configurado.
- No hay cambios de API, backend, base de datos, almacenamiento, métricas, dependencias, Pages, DNS, proxy, base path, workflows ni otros repositorios.
- El cambio conserva la compatibilidad de identificadores y recursos históricos; no requiere migración ni retiro de rutas o datos persistentes.
