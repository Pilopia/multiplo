# Design

## Contexto y decisiones de la maqueta aprobada
La maqueta local aprobada (`maqueta/272-tabla1-6x1-1x6`) validó el flujo completo en móvil `360 × 740` con puntero táctil y sonido apagado desde la entrada real de **Nueva aventura**:
1. En `js/adventure-orchestrator.js`, cuando `includeTabla1Scene && table === 1`, los dos primeros slots de práctica (`practiceIndexes[0]` y `practiceIndexes[1]`, que generaban dos formularios `agrupaciones-template-1` con `<select>`) se sustituyen por una única actividad `tabla-1-commute-v1` (`family: 'tabla-1-commute'`) colocada después de aplicar `includeRepeatedSums` para preservar intactos los conteos y la fase `closing`.
2. En `js/tabla-1-scene.js`, la salida de celebración anuncia continuidad («Seguir jugando» / `adventure.tabla1.celebrar.keepPlaying`).
3. El nuevo componente `js/tabla-1-commute-scene.js` divide el tramo en cinco pantallas de acción única (`repartir6`, `ver6x1`, `juntar1x6`, `predecir4`, `emparejar4`) para garantizar `scrollWidth <= 360` y `scrollHeight <= 740` incluso en estados de error, sin recortar controles ni usar dropdowns o botones primarios competidores.

## Criterio visual del producto final (platos reconocibles)
Para pasar de marcadores de maqueta al producto final:
- Cada plato (vacío, con una manzana, o plato grande al juntar) debe renderizarse con un recurso gráfico dedicado o SVG coherente con la estética de Múltiplo (`assets/objects/plato.svg` o equivalente en el componente), con **borde exterior visible, ala/contorno de plato y centro diferenciado**, de modo que un niño de 6 años reconozca un plato incluso vacío sin leer la palabra.
- La manzana (`assets/objects/manzana.svg`) debe apoyarse claramente dentro del centro del plato sin solaparse ni confundirse con el borde.
- Mantener áreas cómodas de toque y arrastre (`touch-action: none` en tokens arrastrables, limpieza en `pointercancel` sin alterar estado).

## Persistencia, i18n y compatibilidad
- `js/session-recovery.js` valida y restaura el estado de `tabla-1-commute` (`step`, `plates6`, `predictWrong`, `predictSolved`, `matchWrong`, `matchSolved`, `hadError`).
- `js/adventure-audio.js` registra `tabla-1-commute-v1` reutilizando audios editoriales existentes (sin generar audios nuevos).
- Todos los textos visibles y `aria-label` se exponen vía `i18n-contract.js` / `adventureText` en `es-419`, `pt-BR` y `en-US`.
- No se modifican `#273`, `#274`, Inicio, área adulta ni otras tablas.
