# Contrato i18n de Múltiplo — Request #58

La única infraestructura de internacionalización del Change es
`js/i18n-contract.js`, con el inventario derivado en `js/i18n-inventory.js`.
Recibe catálogos locales explícitos, valida sus entradas
y resuelve mensajes locales sin red, audio ni acceso editorial TSV.

## Locales

| Locale | Estado en #58 | Regla |
|---|---|---|
| `es-419` | asignado, completo y habilitado | catálogo operativo |
| `pt-BR` | catálogo editorial completo de #67 y habilitado | se ofrece con cobertura cerrada |
| `en-US` | fixture de contrato, incompleto y no habilitado | no se ofrece |
| `es` | alias heredado | resuelve `es-419`; no es un cuarto locale |

La compatibilidad conserva `language: es`, `<html lang="es">`, `manifest.webmanifest`
y el fallback textual `audioFallback`. El enlace adulto vigente es exactamente
`https://pilopia.com/familias/`.

## Inventario de superficies presentes

| Clave | Superficie | Parámetros | Audio |
|---|---|---|---|
| `adventure.welcome` | aventura/inicio | — | — |
| `adventure.continue` | aventura | — | — |
| `adventure.hint` | aventura/accesibilidad | — | `evento_ofrecer_pista` |
| `adult.area` | adultos | — | — |
| `adult.chooseprofile` | adultos | — | — |
| `adult.familieslink` | adultos | — | — |
| `pwa.install` | PWA | — | — |
| `pwa.offline` | PWA/offline | — | — |
| `accessibility.soundon` | accesibilidad | — | — |
| `accessibility.soundoff` | accesibilidad | — | — |
| `errors.generic` | errores | — | — |
| `errors.network` | errores/offline | — | — |
| `offline.unavailable` | offline | — | — |
| `game.questionprogress` | aventura/juego | `current:number`, `total:number` | — |

Las superficies futuras (`portal-familiar`, nuevos mundos, traducción masiva y
audios no aprobados) quedan fuera de este Change. El selector de idioma forma
parte del contrato de Request #59. `audio_id` solo expresa una intención conocida; el
texto equivalente siempre permanece disponible y la validación nunca genera,
transcribe, descarga ni transporta MP3.

## Censo de la línea base

- **Reuse:** `js/adventure-orchestrator.js` conserva `audioFallback`; el catálogo
  Fola existente conserva los IDs de audio ya aprobados.
- **Modify:** `js/app.js` inicializa la resolución única y usa una clave para el
  enlace adulto, preservando el texto y el flujo invitado.
- **Retain:** `js/progression.js`, `js/auth-context.js`, `manifest.webmanifest`,
  `index.html` (`language`, `lang`, enlace de familias) y el almacenamiento local.
- **No existe:** una segunda base i18n, acceso TSV o una ruta de transporte de
  audio para este contrato. El selector de idioma se implementa mediante el
  modelo único descrito en la sección de Request #59.
# Request #59 — resolución y selector

La resolución es pura y no consulta GPS, IP, red ni almacenamiento de país. La
precedencia es:

| Orden | Entrada | Normalización |
|---|---|---|
| 1 | Preferencia explícita | `es`/`es-*` → `es-419`; `pt`/`pt-*` → `pt-BR`; `en`/`en-*` → `en-US` |
| 2 | Primer idioma compatible del navegador | Se conserva el orden de `navigator.languages` |
| 3 | País aproximado ya disponible | BR/PT/AO/MZ → PT; países anglófonos → EN; países hispanohablantes → ES |
| 4 | Ninguna entrada compatible | `en-US` |

Los países multilingües no se almacenan ni activan un servicio de ubicación; se
usa únicamente el valor aproximado que ya entregue el llamador. El runtime
mantiene `logicalLocale` (preferencia) separado de `effectiveLocale` (catálogo
completo operativo). Las fixtures ES/PT/EN validan forma y claves; PT se declara
completo únicamente al cerrar todas las claves de #62. `en-US` permanece fixture
incompleto y no se habilita en este Change.

El selector reutiliza un único modelo accesible en encabezado y ajustes, con los
endónimos `Español`, `Português (Brasil)` y `English`. Solo un catálogo completo
se puede activar. La preferencia se guarda bajo una clave versionada derivada de
`guest` o del `profileId` UUID canónico; el fallo de storage queda en memoria y
no modifica checkpoints, semillas, evaluaciones, recompensas ni progreso.

Cada activación manual emite `multiplo:languagechange` con locale lógico y
efectivo. No reproduce audio ni cancela narración: esa frontera pertenece a #69.
La secuencia FIFO es `#53 → #58 → #59 → #62 → #67 → #68`. Este Change mantiene
el enlace exacto de familias, el alias `language: es`, `<html lang="es">`, el
fallback textual y QA local sintético con red externa bloqueada; no usa TSV/MP3,
GPS/IP ni despliega.

Trazabilidad: issue #59; implementación en `js/i18n-contract.js`, integración
en `js/app.js`/`index.html`, contrato visual en `css/styles.css`, y pruebas en
`tests/request-59-language-selector.test.js` y su E2E local.
