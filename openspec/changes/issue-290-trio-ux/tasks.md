## 1. Implementación
- [x] 1.1 Acotar el tamaño del fantasma, mantener arrastre/cancelación y ocultar la etiqueta redundante sin perder nombre accesible.
- [x] 1.2 Reutilizar locuciones aprobadas; alternancia por acierto, texto exacto y replay estable en ES/EN/PT; mantener silencio/reintento.
- [x] 1.3 Reutilizar cinco decoraciones aprobadas y preservar reduced motion, limpieza y efectos propios de Trío, sin alterar Manzana.

## 2. Verify
- [x] 2.1 Ejecutar escenarios Gherkin en navegador local: touch, pen, desktop; cancelación, scroll, drop, accesibilidad; variedad de texto, audio y decoración incluyendo replay/error/silencio.
- [x] 2.2 Ejecutar regresión de Manzana, Ruedas y Trío, unitarias, build y OpenSpec strict. Registrar comandos y evidencia exacta; preparar candidato para PR separado del #287. No desplegar como parte de Verify.

Evidencia de Verify del candidato local sobre b1337b7:
- OpenSpec 1.9.0 strict pasó antes de Apply y después. El diseño mantiene la semántica del juego sin cambiar campos de almacenamiento ni assets.
- 24/24 unitarias: catálogo de 3/6/6 clips, coincidencia exacta de textos por idioma con manifiestos y archivos existentes; ordinal consecutivo hasta final, estado tras error/restauración; planes, audio y arrastre compartido.
- 7/7 E2E privadas contra el artefacto `dist/pages`: arrastre touch y lápiz con fantasma 33 × 33 (±1 px), destino, drop único, cancelación y scroll; ratón nativo, nombre AX accesible y etiqueta de mapa; tres aciertos distintos con locuciones efectivamente reproducidas, replay estable y reintento en ES/EN/PT; sonido desactivado mediante el control de la app y movimiento reducido. Chromium headless, peticiones externas bloqueadas, sin pruebas de sitio público.
- Regresión compartida de arrastre Manzana/Ruedas, 1/1 tras el guard de `dragstart`. El guard se añadió tras reproducir que el lápiz iniciaba arrastre HTML nativo y perdía `pointerup`; el candidato final pasa touch, lápiz y ratón.
- `npm run build:pages` correcto. El nuevo E2E está incorporado al script `test:e2e:staging` real sin modificar workflows y rechaza cualquier destino salvo loopback y el Staging LAN autorizado. La ejecución en LAN y promoción quedan pendientes de completar la entrega anterior; no se han realizado.

- Regresión Chromium final de los tres mundos: 13/13, nueve recorridos completos de Manzana/Ruedas/Trío en ES/EN/PT y cuatro regresiones (arrastre común, errores de Manzana, pan de Ruedas y #283). Manzana usa su parámetro de playback de pruebas a 8×; no es audición subjetiva. La primera falla de lápiz quedó corregida y todos los tests finales pasan.
- Review independiente: no halló defectos bloqueantes; el test de tamaño se endureció a 33 px ±1 y se reejecutó (7/7). No hay nuevos audios ni assets.
- PR hacia main, ejecución LAN y Sync/Archive se mantienen como gates posteriores a la finalización de la versión #287, con evidencia del SHA exacto incorporado; no se afirma que se hayan efectuado.
