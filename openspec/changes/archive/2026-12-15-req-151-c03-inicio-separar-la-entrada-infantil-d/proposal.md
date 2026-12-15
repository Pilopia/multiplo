# Proposal

## Why

Inicio debe orientar primero al niño hacia la aventura, sin hacer que una cuenta, la sincronización o los controles adultos parezcan requisitos para jugar. Este cambio atiende H-UX-01 y H-PERSIST-02 separando visual y navegablemente la entrada infantil de la superficie adulta, manteniendo el juego invitado y el retorno predecible.

## What Changes

- Hacer que `Jugar`/`Continuar` sea la acción primaria y visible de Inicio; al activarla, el invitado entra directamente al juego sin cuenta ni interacción con controles adultos.
- Mantener una entrada adulta explícita que agrupe cuenta, perfiles, sincronización y opciones adultas en una superficie separada del recorrido infantil.
- Conservar consentimiento, acceso adulto, el enlace exacto `https://pilopia.com/familias/`, aislamiento de perfiles y los estados de error de identidad ya contratados.
- Garantizar foco visible, orden de teclado utilizable y retorno a Inicio desde la superficie adulta, restaurando el foco en la entrada que la abrió.
- Mantener los contratos de juego invitado, almacenamiento local, API existente y publicación; no añadir registro, portal familiar, backend, telemetría, infraestructura ni cambios de Pages/DNS/proxy/base path.
- Añadir cobertura negativa que demuestre que la entrada adulta no es requisito para jugar y cobertura positiva de los recorridos infantil y adulto en Chromium local a 360 px, con evidencia visual del recorrido.

## Capabilities

### New Capabilities

<!-- No new capability: this is a behavioral delta to existing entry, identity, and responsive experience contracts. -->

### Modified Capabilities

- `adventure-continuous-orchestration`: la entrada infantil primaria debe dirigir a la aventura sin mezclar catálogo o controles adultos, conservando las entradas adultas autorizadas.
- `optional-identity-and-profile-access`: la superficie adulta debe abrirse únicamente desde una entrada explícita, mantener consentimiento y devolver al punto de Inicio que la abrió sin alterar el acceso adulto.
- `web-base-responsive-pwa`: Inicio debe presentar la acción infantil como principal, mantener la entrada adulta separada y operar con foco/teclado y viewport móvil estrecho.

## Impact

- Interfaz y navegación en `index.html`, `js/app.js` y `css/styles.css`, reutilizando las claves editoriales y la URL de familias existentes.
- Pruebas unitarias y E2E locales de entrada, foco, retorno, responsive y separación de superficies; Chromium/Puppeteer contra servidor local con red externa bloqueada.
- No se modifican endpoints, contratos de API, almacenamiento durable, infraestructura, workflows ni sitios externos. La validación staging queda preparada para `MULTIPLO_STAGING_URL` si el workflow existente la requiere, pero no se ejecuta contra staging antes de PR1.
