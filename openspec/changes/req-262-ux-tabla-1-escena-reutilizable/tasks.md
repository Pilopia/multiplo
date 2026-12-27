# Tasks

## 1. Modelo puro y persistencia de la escena Tabla del 1

- [ ] 1.1 Implementar el módulo puro de estado y transiciones para la escena reutilizable de la Tabla del 1 (`repartir`, `seleccionar`, `conectar`, `cierre`) en `js/tabla-1-scene.js` y verificar con pruebas unitarias positivas/negativas (3 canastas en `repartir`, 4/6 vs 5 en `seleccionar`, `3 × 1`/`5 × 1` vs `4 × 1` en `conectar`, serialización y restauración).
- [ ] 1.2 Integrar el checkpoint serializable de la escena en la recuperación de Aventura (`js/adventure-orchestrator.js` / `js/session-recovery.js`) y verificar en pruebas unitarias que recargar conserva fase, escena y piezas/selecciones confirmadas.

## 2. Interfaz móvil, interacción dual y flujo en Aventura

- [ ] 2.1 Renderizar la escena reutilizable de los cuatro momentos dentro del flujo de Aventura (`js/app.js` y `css/styles.css`) siguiendo la composición de `docs/references/tabla-del-1/` (Fola fuera del texto en «Elegir», flecha inicial neutral en «Conectar», acción única «Listo», alternativa de arrastre/toque/teclado) y verificar en pruebas unitarias/DOM que conserva el splash y la entrada adulta separada (`#151`).
- [ ] 2.2 Asegurar contraste, tamaño táctil en móvil (`360px`), funcionamiento con sonido apagado sin generar audios nuevos y registro de evidencia sin penalizaciones.

## 3. Verificación E2E local y regresión

- [ ] 3.1 Añadir y ejecutar prueba E2E en Chromium móvil (`360px`) con sonido apagado y red externa bloqueada cubriendo el recorrido completo de `#262` (error 4/6 en «Elegir» → corrección a 5 → error `3 × 1` en «Conectar» → corrección a `4 × 1` → recarga/recuperación → cierre) y comprobar que una aceptación incorrecta falla la prueba.
- [ ] 3.2 Ejecutar la suite completa de pruebas locales (`npm test` / comandos de `package.json`) y registrar evidencia en el PR para revisión humana independiente.

## Workflow follow-up

- Validar que el recorrido interactivo y la revisión humana en móvil sin audio aprueben el candidato antes de archivar el Change (`openspec-archive-change`).
