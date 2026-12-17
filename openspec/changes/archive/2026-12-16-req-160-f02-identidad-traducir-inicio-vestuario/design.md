# Design

## Context

Véase `proposal.md` para la motivación y alcance. Actualmente `js/i18n-contract.js` e `js/i18n-inventory.js` cubren los estados infantiles de Aventura (#159), pero Inicio (`#view-inicio`, `#levels-section`, `#header-logo`, pie institucional), el área adulta (`#identity-surface`, `js/auth-feedback.js`) y partes del vestuario (`js/wardrobe-celebration.js`, `js/editorial-contract.js`, `index.html`) aún conservan cadenas fijas en español, nombres de accesorios en inglés (`accessory.glasses` -> `glasses`) o menciones visibles de «Fola» (`Vestuario de Fola`, `Guarda-roupa da Fola`, `Fola's wardrobe` y textos de respaldo en `js/fola-adventure-text.js`).

## Goals / Non-Goals

**Goals:**
- Unificar la traducción trilingüe (`es-419`, `pt-BR`, `en-US`) de Inicio, niveles, ayuda, vestuario y área adulta a través de `js/i18n-contract.js` e `js/i18n-inventory.js`.
- Sustituir toda mención visible o accesible de «Fola» por «Múltiplo» en UI, atributos ARIA/`alt`, contratos editoriales visibles y documentación afectada.
- Re-renderizar reactivamente Inicio, niveles, vestuario abierto y área adulta al cambiar de idioma (`onLanguageChange`), conservando estado de sesión, perfil, niveles y accesorios.
- Mantener soporte E2E para servidor local del worktree (red externa bloqueada) y `MULTIPLO_STAGING_URL` para `e2e-staging`.

**Non-Goals:**
- Renombrar identificadores técnicos internos que no se muestran al usuario (`FOLA_APPLICATION_IDS`, `FOLA_BASE_PATH`, `FOLA_RELEASE`, `mascotTechnicalId`, `accessory.*`, claves de `localStorage` ni `assets/audio/fola/`).
- Migrar o reiniciar inventarios, estrellas o desbloqueos existentes.
- Producir audios, modificar APIs o cambiar infraestructura/Pages.

## Decisions

1. **Catálogo centralizado en `js/i18n-contract.js` e inventario en `js/i18n-inventory.js`**
   - *Decisión:* Agregar claves tipadas para Inicio, niveles, ayuda, pie, área adulta (incluidos formularios, recuperación, perfiles, sincronización y mensajes de estado) y nombres de los 5 accesorios del vestuario dentro de `js/i18n-contract.js`, registrándolas en `CONTRACT_INVENTORY_KEYS` y `SURFACES` de `js/i18n-inventory.js`.
   - *Alternativa descartada:* Diccionarios locales ad-hoc en `js/app.js` o `js/auth-feedback.js`, porque romperían la validación contractual única de `i18n-contract.js` y el inventario de superficies.
2. **Sustitución de marca visible Fola -> Múltiplo preservando IDs técnicos**
   - *Decisión:* Actualizar `wardrobe.title`, `CELEBRATION_COPY` (`js/wardrobe-celebration.js`), `REQUEST_74_TEXT` (`js/editorial-contract.js`), `index.html`, textos de respaldo visibles en `js/fola-adventure-text.js` (`adv_welcome_01`, `adv_reward_10..14`) y documentación de producto afectada, manteniendo intactos `mascotTechnicalId`, `FOLA_APPLICATION_IDS`, `FOLA_BASE_PATH`, IDs `accessory.*` y claves de almacenamiento.
   - *Alternativa descartada:* Renombrar variables/rutas técnicas `fola-*` o IDs `accessory.*`, lo cual rompería compatibilidad de activos, desbloqueos guardados y pruebas existentes sin aportar valor al usuario.
3. **Re-renderizado reactivo de Inicio, área adulta y vestuario en `onLanguageChange`**
   - *Decisión:* Extender `I18N_NODES` / `I18N_ARIA_NODES` en `js/app.js` para nodos estáticos de Inicio, área adulta, ayuda y pie, y actualizar `updateLevelsView()`, `renderProfiles()`, `renderWardrobeSurface()` (cuando esté visible) y mensajes dinámicos de `auth-feedback.js` usando `i18n.effectiveLocale()`.
   - *Alternativa descartada:* Recargar la página al cambiar idioma, lo que violaría la conservación de estado en memoria (sesión, foco y vistas abiertas).

## Risks / Trade-offs

- [Pruebas unitarias/contrato existentes que esperan `'Vestuario de Fola'` o `"Fola's wardrobe"`] → Auditar y actualizar las aserciones contractuales en `tests/` junto con la prueba negativa previa y positiva posterior de Request #160.
- [Cadenas dinámicas de `auth-feedback.js` o `progress-sync` fuera de `I18N_NODES`] → Cubrir explícitamente `recoveryErrorMessage(error, { locale })`, estados de `logout`, `renderProfiles` y `#progress-sync-panel` con claves i18n y verificación E2E en los 3 locales.
