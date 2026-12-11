# Contrato i18n de Múltiplo — Request #58

La única infraestructura de internacionalización del Change es
`js/i18n-contract.js`, con el inventario derivado en `js/i18n-inventory.js`.
Recibe catálogos locales explícitos, valida sus entradas
y resuelve mensajes locales sin red, audio ni acceso editorial TSV.

## Locales

| Locale | Estado en #58 | Regla |
|---|---|---|
| `es-419` | asignado, completo y habilitado | catálogo operativo |
| `pt-BR` | fixture de contrato, incompleto y no habilitado | no se ofrece |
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

Las superficies futuras (`selector-de-idioma`, `portal-familiar`, nuevos mundos,
traducción masiva y audios no aprobados) quedan fuera de este Change. `audio_id` solo expresa una intención conocida; el
texto equivalente siempre permanece disponible y la validación nunca genera,
transcribe, descarga ni transporta MP3.

## Censo de la línea base

- **Reuse:** `js/adventure-orchestrator.js` conserva `audioFallback`; el catálogo
  Fola existente conserva los IDs de audio ya aprobados.
- **Modify:** `js/app.js` inicializa la resolución única y usa una clave para el
  enlace adulto, preservando el texto y el flujo invitado.
- **Retain:** `js/progression.js`, `js/auth-context.js`, `manifest.webmanifest`,
  `index.html` (`language`, `lang`, enlace de familias) y el almacenamiento local.
- **No existe:** una segunda base i18n, selector de idioma, acceso TSV o una ruta
  de transporte de audio para este contrato.
