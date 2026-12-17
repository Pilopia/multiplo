# Proposal

## Why

Inicio, niveles, ayudas, el vestuario y el área para adultos aún mantienen textos fijos en español en `index.html`, `js/app.js`, `js/auth-feedback.js` y en nombres de accesorios de `js/wardrobe-celebration.js`, además de exponer la marca heredada «Fola» en `'Vestuario de Fola'` / `'Guarda-roupa da Fola'` / `"Fola's wardrobe"` y en textos visibles o accesibles de respaldo (`H-I18N-01`, `H-UX-05`). Este cambio completa la traducción trilingüe (`es-419`, `pt-BR`, `en-US`) de Inicio, controles, ayuda, área adulta y vestuario, y sustituye toda mención visible o accesible de Fola por Múltiplo conservando los identificadores técnicos legados, la estrella, los accesorios y los desbloqueos existentes.

## What Changes

- Ampliar el catálogo e inventario i18n (`js/i18n-contract.js`, `js/i18n-inventory.js`) con claves en `es-419`, `pt-BR` y `en-US` para:
  - Controles, ayuda, niveles, encabezado, pie institucional y textos de Inicio (`#view-inicio`, `#levels-section`, `#header-logo`, `#app-footer`).
  - Superficie y mensajes del área para adultos (`#identity-surface`, acceso Google adulto, acceso infantil, recuperación infantil y sus mensajes de validación/error en `js/auth-feedback.js`, selección de perfiles y panel de sincronización voluntaria).
  - Vestuario y accesorios (`wardrobe.title`, nombres localizados de los 5 accesorios y controles de equipar/quitar/continuar).
- Sustituir `'Vestuario de Fola'`, `'Guarda-roupa da Fola'`, `"Fola's wardrobe"` y cualquier otra mención visible o accesible (`aria-label`, `alt`, texto de respaldo en `js/fola-adventure-text.js`, `js/wardrobe-celebration.js`, `js/editorial-contract.js`, `index.html`, `js/app.js` y documentación afectada) por Múltiplo, sin alterar identificadores técnicos legados que no se muestran (`FOLA_APPLICATION_IDS`, `FOLA_BASE_PATH`, `mascotTechnicalId`, `accessory.*`, claves de almacenamiento ni desbloqueos existentes).
- Re-renderizar reactivamente Inicio, niveles, vestuario y área adulta cuando cambia el idioma en tiempo real (`onLanguageChange`), conservando el estado de sesión, perfil seleccionado, inventario de accesorios y desbloqueos sin migración ni reset.
- **Fuera de alcance:** no se producen ni modifican audios ni TTS/STT, no se alteran endpoints de API ni contratos de autenticación/sincronización, y no se modifica infraestructura, Pages ni despliegue.

## Capabilities

### New Capabilities

### Modified Capabilities
- `internationalization-contract`: Cubrir en `es-419`, `pt-BR` y `en-US` Inicio, niveles, controles, ayuda, vestuario y área adulta; sustituir las menciones visibles y accesibles de Fola por Múltiplo conservando identificadores técnicos legados y accesorios existentes; y actualizar reactivamente estas superficies al cambiar de idioma.
- `optional-identity-and-profile-access`: Localizar la superficie adulta, sus formularios, controles, selección de perfiles, sincronización y mensajes de error/recuperación en `es-419`, `pt-BR` y `en-US`, conservando el juego invitado, el enlace `https://pilopia.com/familias/`, el retorno con foco y el aislamiento de perfiles.

## Impact

- **Código afectado:** `index.html`, `js/i18n-contract.js`, `js/i18n-inventory.js`, `js/app.js`, `js/auth-feedback.js`, `js/wardrobe-celebration.js`, `js/editorial-contract.js`, `js/fola-adventure-text.js` y documentación afectada que muestre `'Vestuario de Fola'` o menciones visibles de Fola como nombre visible del producto/vestuario.
- **Pruebas afectadas:** nueva suite unitaria y E2E para Request #160 (prueba negativa previa al cambio, prueba positiva en los tres locales para Inicio, área adulta y vestuario, y regresión de equipamiento con perfil con accesorios existentes), soporte de `MULTIPLO_STAGING_URL` para `e2e-staging`, y verificación de regresión sobre `tests/i18n-contract.test.js`, `tests/editorial-contract.test.js` y pruebas relacionadas.
- **Dependencias:** #151 (separación de entrada infantil y superficie adulta en Inicio).
