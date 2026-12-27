# Design

## Context
El Issue `#262` introduce la escena interactiva reutilizable para la **Tabla del 1** dentro de la Aventura existente (`js/adventure-orchestrator.js`, `js/app.js`, `css/styles.css`), tomando como referencia de composición y jerarquía los cuatro wireframes estáticos en `docs/references/tabla-del-1/` (`01-repartir.png`, `02-elegir.png`, `03-conectar.png`, `04-celebrar.png`). Ver `proposal.md` para motivación y alcance.

## Goals / Non-Goals

**Goals:**
- Construir un módulo de escena reutilizable ligero en vanilla JS (`js/tabla-1-scene.js` o componente equivalente) con cuatro sub-estados puros y serializables: `repartir`, `seleccionar`, `conectar`, `cierre`.
- Soportar interacción equivalente en **toque/dedo**, **ratón** y **teclado** (arrastre con puntero con zona amplia de destino + alternativa de toque/clic y navegación por teclado; flecha SVG interactiva en `conectar` + alternativa de toque/teclado sin sugerir respuesta).
- Mantener la estrella Fola fuera del texto en «Elegir», evitar pistas visuales de la respuesta en el primer intento de «Conectar», y conservar `X` / salida con guardado automático local (`js/session-recovery.js`).
- Reutilizar los assets SVG/CSS existentes y textos/audio pregrabado disponible sin generar nuevos audios.

- **Non-Goals:**
- No tocar Inicio/splash, el área adulta separada (`#151`), las tablas 2–5 (`#265`–`#268`) ni el backend (`Pilopia/pilopia-api`).
- No modificar workflows/Pages ni generar nuevos archivos de audio.
- La aprobación de los PNG estáticos es solo referencia visual y no sustituye la validación previa de la maqueta jugable ni la revisión independiente final.

## Decisions
1. **Estado puro y serializable por subfase (`repartir` | `seleccionar` | `conectar` | `cierre`):**
   - La lógica de transición, validación y estado parcial (canastas ocupadas, manzanas seleccionadas, intentos en transferencia, demo inicial de Fola) vive en un módulo puro testeable en Node sin DOM, separado del renderizador DOM/Pointer Events.
   - *Alternativa descartada:* incrustar toda la lógica dentro de `js/app.js`, lo que dificultaría probar las reglas matemáticas y la recuperación de checkpoint.
2. **Integración en el checkpoint de sesión existente:**
   - El estado serializable de la escena se guarda en el checkpoint local tras cada interacción confirmada (colocar pieza, marcar/desmarcar manzana, confirmar «Listo», intento en «Conectar», transición de subfase) usando el mecanismo de persistencia local existente.
3. **Accesibilidad e interacción dual (puntero + teclado/toque):**
   - En `repartir`: Pointer Events para arrastrar con retorno suave si se suelta fuera o en canasta llena, más toque directo sobre manzana/canasta y controles de teclado.
   - En `seleccionar`: toggles accesibles (`aria-pressed`) con indicador visual de selección que no depende solo del color, y botón único «Listo».
   - En `conectar`: flecha SVG desde el punto origen hasta el puntero (o flecha neutral inicial que no apunta a ninguna opción), más selección por toque/clic/teclado entre `3 × 1`, `4 × 1` y `5 × 1`.

## Risks / Trade-offs
- [Arrastre táctil en móvil 360px entra en conflicto con scroll vertical] → Usar `touch-action: none` únicamente sobre los elementos arrastrables y ofrecer toque/teclado equivalente.
- [Estado parcial inconsistente al recargar en mitad de una subfase] → Validar y normalizar el snapshot serializado al restaurar desde `localStorage` con fallback seguro al inicio de la subfase actual.
