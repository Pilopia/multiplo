# Spec Delta

## ADDED Requirements

### Requirement: Inicio, controles, ayuda y vestuario cubren es-419, pt-BR y en-US sin mostrar Fola
El catálogo e inventario i18n existentes (`es-419`, `pt-BR` y `en-US`) SHALL cubrir todas las cadenas visibles y accesibles de Inicio (encabezado, controles globales, ayuda, niveles 1–10 con sus estados y etiquetas accesibles, y pie institucional) y del vestuario (título, nombres de los cinco accesorios, controles de equipar/quitar/continuar, estado vacío y mensajes de celebración/respaldo). Toda mención visible o accesible de «Fola» (incluido «Vestuario de Fola», «Guarda-roupa da Fola», «Fola's wardrobe» y textos equivalentes de respaldo) SHALL sustituirse por «Múltiplo» sin alterar los identificadores técnicos legados que no se muestran, ni la estrella, los accesorios ni los desbloqueos existentes.

#### Scenario: Inicio y vestuario sin cadenas de otro idioma ni Fola visible o accesible
- **DADO** cada locale operativo (`es-419`, `pt-BR` y `en-US`)
- **CUANDO** se visita Inicio, se despliegan los niveles y se abre el vestuario
- **ENTONCES** los controles, ayuda, niveles, pie y vestuario muestran textos y nombres accesibles (`aria-label`, `alt`, `role="status"`, botones y encabezados) en el locale activo, sin mezclar cadenas de otro idioma y sin que aparezca «Fola» en texto visible ni accesible

#### Scenario: El vestuario conserva inventario, accesorios e identificadores técnicos al equipar
- **DADO** un perfil sintético o invitado con accesorios existentes desbloqueados bajo sus identificadores estables
- **CUANDO** se abre el vestuario y se equipa o quita un accesorio en cualquier locale
- **ENTONCES** el accesorio se equipa y persiste sobre la estrella sin migración ni reset, conservando el inventario, los desbloqueos y los identificadores técnicos internos existentes

### Requirement: El cambio de idioma actualiza Inicio, área adulta y vestuario en caliente
Al cambiar el idioma manualmente en `es-419`, `pt-BR` o `en-US` desde Inicio, el área adulta o el vestuario, la interfaz SHALL re-renderizar inmediatamente los textos visibles y accesibles de la superficie activa y de los controles globales sin recargar la página ni perder el estado de sesión, perfil seleccionado, niveles desbloqueados o accesorios equipados.

#### Scenario: Cambio de idioma con vestuario y área adulta abiertos
- **DADO** el usuario en Inicio con el área adulta o el vestuario abiertos y estado previo en sesión o inventario
- **CUANDO** cambia de idioma mediante el selector
- **ENTONCES** los textos visibles y accesibles se actualizan inmediatamente al nuevo locale sin perder la sesión, el perfil seleccionado, los niveles ni los accesorios equipados
