# Proposal

## Why
El Issue `#262` (`[UX infantil] Tabla del 1: repartir, seleccionar y conectar en una escena reutilizable`) busca que un niño de seis años descubra en la **Aventura** existente de Múltiplo la regla de la tabla del 1 (*con una pieza por grupo, necesita tantas piezas como grupos*), mediante una escena visual reutilizable en tres momentos interactivos (repartir, seleccionar y conectar/transferir) y un cierre breve, alineada con los cuatro wireframes aprobados en `docs/references/tabla-del-1/` y con la experiencia infantil sin audio ni penalizaciones.

## What Changes
- Incorporar una escena infantil reutilizable en el flujo existente de Aventura para la **Tabla del 1** (`a × 1`), compuesta por cuatro pasos progresivos:
  1. **Calentamiento (Repartir):** 3 canastas visibles y 1 manzana por canasta, con demostración inicial de Fola colocando la primera manzana y consigna breve («Pon una en cada canasta»). Soporta arrastre táctil/ratón, toque/clic y teclado equivalente, sin botón «Comprobar»; al completar las 3 canastas anima el conteo y muestra `3 × 1 = 3`.
  2. **Ejercicio central (Seleccionar / Elegir):** 5 canastas vacías y 8 manzanas disponibles («¿Cuántas necesitas?»). Un toque/clic/tecla selecciona y otro desmarca con distinción visible no dependiente solo del color; única acción principal visible «Listo». Si confirma 4 muestra una canasta vacía sin borrar la selección; si confirma 6 indica que sobra una; si confirma 5 anima una por canasta y muestra `5 × 1 = 5`.
  3. **Estiramiento (Transferir / Conectar):** cambia de cantidad y contexto (4 platos en la mesa, una manzana en cada uno) con un punto que inicia una flecha hacia las opciones (`3 × 1`, `4 × 1`, `5 × 1`), además de alternativa de tocar punto + opción y teclado. No sugiere ni resalta la respuesta en el primer intento; solo `4 × 1` permite avanzar al cierre; `3 × 1` o `5 × 1` mantienen el reto para corregir sin penalización, con opción de repartir si duda.
  4. **Cierre:** celebración breve que refleja lo realizado (p. ej. «Pusiste una manzana en cada plato»), sin otra pregunta ni cifras heredadas de rondas, preservando el guardado automático local por fase/selección/piezas colocadas.
- Mantener intactas la identidad global, la entrada directa por Aventura sin cambiar el splash ni el acceso adulto separado (`#151`), el audio pregrabado existente (sin generar audios nuevos en este issue) y el alcance exclusivo de la Tabla del 1 (sin implementar `#265`–`#268`).

## Capabilities

### New Capabilities
- *(Ninguna — se extiende la capacidad existente de Aventura).*

### Modified Capabilities
- `adventure-continuous-orchestration`: Añadir la escena reutilizable de la Tabla del 1 (`repartir`, `seleccionar`, `conectar/transferir` y `cierre`) dentro del flujo de Aventura, preservando reintentos sin castigo, guardado automático de fase/estado parcial y validación en móvil sin audio.

## Impact
- **Código afectado (al ejecutar `apply`):** `js/adventure-orchestrator.js`, `js/app.js`, componente/escena reutilizable en `js/`, `css/styles.css`, `js/i18n-contract.js` (si aplica textos de UI), y pruebas unitarias/E2E locales (Chromium móvil 360px con sonido apagado y red externa bloqueada).
- **Sin cambios en:** backend (`Pilopia/pilopia-api`), otros repositorios, workflows/Pages, audios nuevos ni tablas 2–5 (`#265`–`#268`).
