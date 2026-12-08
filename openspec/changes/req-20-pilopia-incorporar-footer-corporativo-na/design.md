# Design

## Context

El cambio evoluciona la capability `web-base-responsive-pwa`, cuyo footer `app-footer` ya tiene requisitos históricos de atribución. La aplicación es HTML/CSS/JS estática, con navegación de vistas en `index.html`, recursos locales y build Pages existente. El diseño debe respetar D-PIL-01, D-PIL-06 y D-PIL-07: no cambiar publicación o rutas, no usar red pública en QA y mantener el footer fuera de la partida.

## Goals / Non-Goals

**Goals:**

- Dar una única superficie corporativa reutilizable a Inicio, niveles y fin de ronda.
- Mantener el contrato exacto de textos, enlaces, copyright local, crédito y SVG canónico.
- Hacer el footer accesible y responsive sin alterar el juego ni sus datos persistentes.
- Permitir comprobación estática y E2E local de superficies, foco, contraste, overflow y ausencia durante partida.

**Non-Goals:**

- No crear rutas físicas, backend, API, autenticación, pagos, donaciones, analítica, publicidad o navegación automática.
- No modificar SEO, PWA, manifest, workflows, Pages, DNS, proxy, base path, audio, reglas, almacenamiento o infraestructura.
- No intervenir en silverman.pro; el enlace de crédito es solo navegación voluntaria declarativa.

## Decisions

1. **Reutilizar `app-footer` y controlar su visibilidad desde las vistas existentes.** Esto evita una superficie duplicada y conserva el contrato de accesibilidad y navegación. Se consideró crear un componente/modal corporativo separado, pero introduciría una pantalla no autorizada y aumentaría el riesgo de superposición durante juego.

2. **Usar enlaces HTML normales con los `href` exactos.** No se añadirá fetch, callback, iframe, prefetch ni cliente de API. Así la interacción es voluntaria, auditable y compatible con pruebas locales que inspeccionan atributos sin abrir destinos públicos.

3. **Versionar el SVG canónico local sin transformación.** El archivo será el recurso de contraste para el fondo oscuro y tendrá nombre estable dentro de `assets/icons`. Se rechaza generar una variante de marca o descargarla en runtime para evitar drift visual y tráfico externo.

4. **Calcular el año al renderizar en el navegador usando el calendario local.** La propiedad se mantiene separada del crédito de desarrollo y no se fija en el markup a un año de despliegue. La prueba congelará la fecha del navegador para comprobar el formato sin depender del reloj real del runner.

5. **Limitar los cambios de producto a `index.html` y `css/styles.css`, más el SVG autorizado.** La lógica de juego no necesita cambios; la visibilidad se expresa con las superficies ya existentes. Cualquier hallazgo que requiera modificar JS, PWA, storage o rutas deberá volver a OpenSpec antes de Apply.

6. **Verificar UI con navegador configurado en Apply/Verify.** Las pruebas automatizadas cubrirán 360×800, 768×1024 y 1280×800, teclado/foco, enlaces exactos, ausencia en Juego, ausencia de overflow y ausencia de requests externos. La validación física posterior queda separada y no sustituye la evidencia reproducible del navegador.

## Risks / Trade-offs

- **[Riesgo]** Un footer visible en el contenedor global podría aparecer durante Juego. → **Mitigación:** criterio explícito de visibilidad por superficie y E2E que inspeccione el DOM/render de Aprende y Juego activo.
- **[Riesgo]** Textos o enlaces largos pueden desbordar en 360 px. → **Mitigación:** layout con wrapping natural, límites de ancho y pruebas en viewport estrecho sin cambiar controles del juego.
- **[Riesgo]** El año local puede variar entre zonas horarias del runner. → **Mitigación:** prueba con reloj controlado y aserción del año local del entorno, no de un valor hardcodeado.
- **[Riesgo]** El logo canónico puede no contrastar si se aplica una regla global heredada. → **Mitigación:** estilos scoped al footer y comprobación visual/estática de fondo `#1E1B18`, logo y texto claro.
- **[Riesgo]** Cambios accidentales en SEO, PWA o identidad del juego por edición amplia de HTML/CSS. → **Mitigación:** diff limitado a tres archivos autorizados, regresiones existentes y revisión de allowlist/build sin ejecución remota.

## Migration Plan

No hay migración de datos ni cambio de contrato de API. En Apply se actualizarán los tres recursos autorizados, se ejecutarán las pruebas locales declaradas y se verificará el build Pages sin cambiar su configuración. El rollback consiste en revertir el commit del Change; no se borran claves, storage, assets históricos ni rutas.

## Open Questions

Ninguna. El issue, D-PIL-07 y el SVG incluido fijan los textos, enlaces, superficies y recurso visual requeridos.
