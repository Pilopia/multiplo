# Tasks

## 0. Validación previa de maqueta jugable (antes de implementar)

- [ ] 0.1 Validar la maqueta jugable desde la entrada infantil en móvil sin sonido (repartir, equivocarse, corregir, transferir y celebrar), dejando evidencia de que los gestos funcionan sin depender de los PNG estáticos.

## 1. Modelo puro y persistencia de la escena Tabla del 1

- [ ] 1.1 Implementar el módulo puro de estado y transiciones para la escena reutilizable (`repartir`, `seleccionar`, `conectar`, `cierre`) en `js/tabla-1-scene.js` y verificar con pruebas unitarias positivas/negativas (3 canastas en `repartir`, 4/6 vs 5 en `seleccionar`, `3 × 1`/`5 × 1` vs `4 × 1` en `conectar`, serialización y restauración).
- [ ] 1.2 Probar la reutilización del componente parametrizado con tres grupos de dos sin construir la tabla del 2: verificar en pruebas unitarias que `3/2/1` (suma 6) bloquea el avance y permite corregir sin reiniciar, y `2/2/2` (suma 6) acepta.
- [ ] 1.3 Integrar el checkpoint serializable de la escena en la recuperación de Aventura (`js/adventure-orchestrator.js` / `js/session-recovery.js`) y verificar en pruebas unitarias que recargar conserva fase, escena y piezas/selecciones confirmadas.

## 2. Interfaz móvil, i18n y flujo en Aventura

- [ ] 2.1 Renderizar la escena reutilizable de los cuatro momentos dentro del flujo de Aventura (`js/app.js` y `css/styles.css`) siguiendo la composición de `docs/references/tabla-del-1/` (Fola fuera del texto en «Elegir», flecha inicial neutral en «Conectar», acción única «Listo», puntero táctil/ratón y teclado equivalente) sin tocar Inicio, área adulta (`#151`), otras tablas ni audios.
- [ ] 2.2 Integrar textos y controles de la escena en `es-419`, `pt-BR` y `en-US`, y asegurar viewport `360 × 740` sin scroll en todos los estados con sonido apagado.

## 3. Verificación E2E final, regresión y revisión independiente

- [ ] 3.1 Añadir y ejecutar prueba E2E en Chromium móvil (`360 × 740`) con puntero táctil, sonido apagado y red externa bloqueada cubriendo el recorrido completo de `#262` (error 4/6 → 5 en «Elegir» → error `3 × 1` → `4 × 1` en «Conectar» → recarga/recuperación → cierre), comprobando que una aceptación incorrecta falla la prueba, sin scroll en los cuatro estados y validando `es-419`, `pt-BR` y `en-US`.
- [ ] 3.2 Ejecutar la suite completa de pruebas locales (`npm test` / comandos de `package.json`) y registrar recorrido independiente sin sonido sobre el mismo SHA en el PR antes de cualquier merge.

## Workflow follow-up

- Mantener `#262` en pausa (`disabled`) hasta autorización explícita de Apply; no fusionar ni desplegar sin revisión independiente y cierre documental (`openspec-archive-change`).
