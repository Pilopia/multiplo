# Proposal

## Why

El Issue #1 necesita una verificación reproducible de que Múltiplo sigue siendo una aplicación independiente, con su artefacto y publicación actuales, sin convertir una incidencia externa de portal, DNS o despliegue en una migración dentro de este repositorio. Ahora el contrato del issue reúne dependencias, inspecciones de configuración, preparación de Fola, build, servido local y juego completo; debe quedar formalizado en OpenSpec para preservar esos límites y producir evidencia real antes de Apply/Verify.

La necesidad de producto es conservar para el niño una aplicación breve, autónoma y jugable, con la experiencia, reglas, recursos versionados, audio degradable y progreso local ya aprobados. El cambio no añade una función visible al juego ni autoriza Issue #11, otros repositorios, publicación remota o reparaciones de infraestructura ajena.

## What Changes

- Crear un contrato OpenSpec de verificación de publicación independiente para `Pilopia/multiplo`, trazado al Issue #1, RF-01/RF-02/RF-07/RF-09 y RNF-01–RNF-07.
- Documentar en el Change la configuración efectiva inspeccionada de `.github/workflows/deploy.yaml`, `package.json`, `scripts/build-pages-artifact.mjs`, `manifest.webmanifest`, referencias locales a recursos y la allowlist efectiva de `dist/pages`.
- Planificar verificaciones locales, con datos sintéticos y mocks, para dependencias FIFO, artefacto Pages, URL/base path sin prefijo físico `/multiplo/`, la ruta relativa `/api/metrics` y la ruta del Worker `multiplo.silverman.pro/api/metrics*`, ausencia de cambios en DNS/proxy/CNAME/workflow, inventario Fola de 490 clips, build, manifest, recursos, progreso, recarga, ronda completa y fallo no bloqueante de métricas.
- Mantener explícitamente fuera de alcance la publicación remota, navegación a sitios públicos, despliegues, workflows remotos, DNS, proxy, redirecciones, CORS, auth, Worker/D1, SQL, telemetría, otros repositorios, sitios históricos de `silverman.pro` y cualquier migración de publicación.
- Permitir únicamente una corrección futura si Apply demuestra un defecto reproducible de recurso o comportamiento dentro del frontend; cualquier corrección deberá preservar la publicación, API, reglas de aprendizaje, claves de almacenamiento y recursos existentes.
- Registrar discrepancias preexistentes como evidencia/limitación, sin crear archivos de infraestructura ni cambiar el comportamiento para hacer pasar la verificación.

## Capabilities

### New Capabilities

- `independent-publication-verification`: contrato de inspección, build, servido local, juego y límites de preservación para demostrar que Múltiplo continúa publicado de forma independiente.

### Modified Capabilities

Ninguna. `web-base-responsive-pwa`, `fola-audio-assets` y `metrics-integration-operations` no cambian sus requisitos de producto; este Change solo define cómo verificar y conservar su comportamiento/configuración existente dentro de los límites del Issue #1.

## Impact

- Artefactos OpenSpec: se añade una delta spec de verificación, además de proposal, design y tasks; no se modifica `openspec/specs/` durante Propose.
- Archivos inspeccionados en Apply/Verify: `.github/workflows/deploy.yaml`, `package.json`, scripts de preparación/build/validación, `manifest.webmanifest`, frontend, tests, assets y `dist/pages` generado. La verificación deberá demostrar que los archivos de infraestructura declarados no cambian.
- Ejecución local: `npm ci` cuando exista lockfile; comprobar primero la presencia local del ZIP Fola exacto y registrar `BLOCKED` sin ejecutar `npm run prepare:fola` si falta; después, cuando exista, ejecutar `npm run prepare:fola`, `npm run build:pages`, `npm test` y `npm run test:e2e` con Chromium local y, si corresponde, `npm run test:metrics` únicamente en modo local tras inspeccionar sus scripts. Antes de cualquier subtest E2E se bloquearán `fonts.googleapis.com` y `fonts.gstatic.com`. No se autoriza `--remote`, credenciales, tráfico público ni navegación a destinos externos.
- Sistemas externos: ninguno será modificado o consultado. La aplicación usa la ruta relativa `/api/metrics` y el Worker declara `multiplo.silverman.pro/api/metrics*`; cualquier dominio `api.pilopia.com` pertenece únicamente a infraestructura externa fuera de alcance y no se exige conservarlo como configuración del repositorio.
- La preparación de Fola usa `.cache/multiplo-fola-v1.1.0-audios-490.zip` o una ruta explícita, SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` y el manifiesto canónico de 490 clips; no se inventan ni sustituyen audios.
