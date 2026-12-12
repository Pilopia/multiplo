# Proposal

## Why

El Request #72 ya dejó disponibles los cinco accesorios y sus IDs de logros, pero Múltiplo todavía no tiene un contrato para representarlos sobre los estados visuales existentes de Fola. Este incremento completa únicamente esa capa gráfica, para que los accesorios desbloqueados puedan componerse de forma legible y segura sin convertirla todavía en una pantalla de vestuario.

## What Changes

- Introducir una capacidad local de composición gráfica para gafas, sombrero, zapatos, capa y armadura/traje.
- Definir slots y anclas estables por estado visual existente de la mascota, conservando expresión, proporciones y legibilidad.
- Reutilizar los recursos gráficos versionados compatibles y rechazar recursos ausentes o incompatibles sin deformar la mascota.
- Permitir la composición de accesorios compatibles y conservar el estado visual anterior cuando se solicite equipar un accesorio bloqueado.
- Integrar exclusivamente los IDs de accesorios y logros producidos por el Change archivado de #72; no crear nuevos logros, personajes, moneda, tienda ni rutas de compra.
- Mantener la composición responsive y accesible en móvil, tablet y escritorio, con fixtures o API local y datos sintéticos para validación.
- No crear todavía una pantalla de vestuario ni exigir el Change posterior #74.
- Sustituir exclusivamente el fragmento visual correspondiente de #55 después de la integración de #72; no reabrir #53 ni ejecutar incrementos posteriores.

## Capabilities

### New Capabilities

- `accessory-layer-composition`: contrato de slots, anclas, recursos locales, composición responsive y rechazo seguro para los cinco accesorios gráficos asociados a los IDs de #72.

### Modified Capabilities

No se modifican los requisitos de `persistent-achievements-rewards`: este Change consume sus IDs estables y estados desbloqueados, pero no cambia el catálogo, las condiciones, la persistencia ni la idempotencia del motor de recompensas.

## Impact

- Afecta los recursos SVG/bitmap locales compatibles con la mascota, el compositor visual del frontend y sus fixtures/pruebas locales.
- Requiere una integración de lectura con el estado de recompensa desbloqueado de #72, sin alterar el namespace, la evidencia educativa, las estrellas ni los desbloqueos.
- Requiere comprobaciones unitarias, de integración y de navegador local para los cinco accesorios, combinaciones compatibles, accesorio bloqueado y viewports responsive; la red externa debe permanecer bloqueada.
- No cambia API, backend, almacenamiento durable remoto, Pages, DNS, Cloudflare, proxy, base path, workflows, otros repositorios, mini me ni despliegue.
