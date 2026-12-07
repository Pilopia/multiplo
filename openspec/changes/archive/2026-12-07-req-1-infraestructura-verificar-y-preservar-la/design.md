# Design

## Context

Este Change formaliza una verificación de conservación para una aplicación HTML/CSS/JS y PWA ya existente. Véase `proposal.md` para la motivación y `specs/independent-publication-verification/spec.md` para el contrato observable. El repositorio ya declara comandos de preparación, build, unidad, E2E y métricas; el navegador Chromium local está disponible, pero el inventario observado no declara un paquete Playwright propio.

La identidad del candidato es el worktree actual de `Pilopia/multiplo`. Las modificaciones previas no relacionadas del worktree se consideran preexistentes y no se sobrescribirán. La configuración pública se tratará como valores inspeccionados o mockeados localmente: no se abrirán destinos, no se consultarán otros repositorios y no se usarán credenciales.

## Goals / Non-Goals

**Goals:**

- Producir evidencia reproducible de que el artefacto Pages, el servido local y el juego conservan su configuración y comportamiento vigentes.
- Cerrar trazabilidad entre el Issue #1, la capacidad nueva, los archivos inspeccionados, los comandos declarados y cada escenario verificable.
- Detectar y documentar discrepancias preexistentes, diferenciando un fallo del repositorio de una incidencia externa de infraestructura.
- Mantener la preparación de Fola reproducible con el ZIP, SHA-256 y manifiesto canónicos.

**Non-Goals:**

- Cambiar código de frontend salvo una corrección explícitamente decidida por un defecto reproducible durante Apply; no se planifica ninguna ahora.
- Cambiar Pages, CNAME, base path, DNS, proxy, rutas, workflow, API, CORS, auth, Worker/D1, SQL, telemetría o repositorios vecinos.
- Probar producción, navegar URLs públicas, desplegar, ejecutar workflows remotos o validar infraestructura ajena desde este Change.
- Modificar las reglas de aprendizaje, audio, claves de progreso, historial, dependencias o estructura de repositorios.

## Decisions

### Verificación por inventario y diff de preservación

Se tomará un inventario previo de los archivos protegidos y de la configuración efectiva; después de preparación/build/servido se repetirá el inventario y se comprobará que no hay modificaciones no autorizadas. Esto permite demostrar conservación sin convertir la prueba en una reconfiguración.

Alternativas rechazadas: editar el workflow para acomodar la prueba, introducir un servidor con `/multiplo/` artificial o validar contra Pages/Cloudflare reales. Esas alternativas cambiarían la infraestructura que el Issue ordena preservar.

### Capacidad nueva de verificación, sin modificar specs de producto

Los requisitos existentes de `web-base-responsive-pwa`, `fola-audio-assets` y `metrics-integration-operations` describen comportamiento ya aprobado. La delta nueva describe el contrato de inspección y evidencia del Issue #1, evitando copiar o alterar requisitos históricos y evitando declarar implementación por la sola existencia de una spec.

### QA con executor configurado y mocks locales

Los comandos declarados se ejecutarán en su orden de preparación. Después de generar `dist/pages`, se levantará un servidor estático local con ese directorio como raíz y el executor de Chromium navegará a esa URL para los flujos reales de navegador; no se usará la raíz del repositorio ni un servidor de desarrollo como sustituto del artefacto publicado. Las callbacks y métricas públicas se representarán como configuración o mocks locales; ningún test abrirá sus destinos. Un fallo de preparación o test conserva su estado FAIL/NOT VERIFIED y se documenta.

### Sin migración ni retirada

No existe un sustituto ni una ruta obsoleta que este Change deba retirar. Por tanto, no se borran CNAME, archivos, claves, rutas ni infraestructura; el ledger de preservación consiste en la lista de archivos protegidos, el inventario de `dist/pages` y los diffs observados.

## Risks / Trade-offs

- **[Riesgo]** Falta el ZIP Fola o la red no permite obtener el artefacto exacto. → **Mitigación:** comprobar primero una ruta local explícita o `.cache/multiplo-fola-v1.1.0-audios-490.zip`; si no existe, registrar `BLOCKED` y no ejecutar `npm run prepare:fola`, evitando así la descarga automática de `RELEASE_URL`; cuando exista, validar checksum/manifest sin inventar audio ni cambiar `RELEASE_URL`.
- **[Riesgo]** Un script de métricas contiene acceso remoto oculto. → **Mitigación:** inspeccionarlo antes; si no puede demostrarse modo local, no ejecutarlo y registrar la limitación.
- **[Riesgo]** El build incluye archivos fuera de allowlist. → **Mitigación:** conservar el build y registrar el inventario discrepante; no corregir el workflow dentro de este Change.
- **[Riesgo]** Un fallo de audio, almacenamiento o navegador parece fallo de infraestructura. → **Mitigación:** separar evidencia del runtime local de la evidencia de publicación, comprobar fallback textual y reportar el límite exacto.
- **[Riesgo]** La validación local no prueba la resolución pública de dominios externos. → **Mitigación:** tratar `api.pilopia.com` únicamente como infraestructura externa fuera de alcance y validar únicamente la ruta relativa `/api/metrics`, la ruta del Worker `multiplo.silverman.pro/api/metrics*` y los valores de configuración/mock local; no abrir destinos públicos.
- **[Riesgo]** Los subtests E2E cargan fuentes desde Google Fonts. → **Mitigación:** instalar un bloqueo de solicitudes para `fonts.googleapis.com` y `fonts.gstatic.com` antes de crear o ejecutar cualquier subtest, registrando cualquier intento como evidencia local.

## Migration Plan

No hay migración ni despliegue. Apply solo añadirá pruebas/evidencia local y, únicamente si se autoriza tras reproducir un defecto, una corrección frontend acotada. El rollback de cualquier corrección candidata consiste en revertir ese cambio frontend; los archivos de publicación e infraestructura permanecen intactos. Verify debe confirmar ausencia de cambios remotos y de modificación de los archivos protegidos.

## Open Questions

No hay preguntas abiertas que cambien el contrato o el plan. La disponibilidad concreta de la caché Fola y el resultado de los comandos son hechos de ejecución que se registrarán como evidencia, no decisiones de alcance.
