# Tasks

## 1. Modelo matemático y contrato de práctica

- [x] 1.1 Implementar el estado efímero de práctica con objetivo dirigido, orientación, grupos y acciones de selección/+/-; verificar límites `a,b,grupos=1..10` y elementos por grupo `0..10` con pruebas unitarias.
- [x] 1.2 Implementar funciones puras de total, suma repetida, arreglo y comprobación exacta; verificar `3×2`, `2×3`, `1×1`, `10×10` y grupos desiguales con total seis.
- [x] 1.3 Implementar el cambio de orientación como acción explícita, conservando total y objetivo original; verificar que filas/columnas y la conmutatividad no se intercambian silenciosamente.

## 2. Integración de UI y accesibilidad

- [x] 2.1 Integrar la entrada opcional desde Mundo 1 y la salida a navegación/ronda sin añadir una quinta pregunta; verificar el flujo con tests de integración y el estado clásico intacto.
- [x] 2.2 Renderizar grupos/arreglos, total, suma repetida, tamaños y etiquetas de filas/columnas con manzana SVG local; verificar casos de producto alto sin desborde en viewport móvil.
- [x] 2.3 Añadir controles equivalentes de toque, clic y teclado con foco y texto accesible; verificar mediante E2E que arrastrar no es necesario y que las tres modalidades producen el mismo resultado lógico.
- [x] 2.4 Añadir comprobación, guía para grupos desiguales, reinicio, abandono y retorno sin penalización; verificar que los estados parciales nunca se anuncian como correctos.

## 3. Aislamiento educativo, voz y persistencia

- [x] 3.1 Conectar la práctica al motor de guía existente con texto de respaldo y sin audios nuevos; verificar que fallo de audio, silencio o almacenamiento no bloquea controles ni navegación.
- [x] 3.2 Mantener la práctica fuera de estrellas, primer intento, repaso, factores de dominio y desbloqueos; verificar invariantes antes/después de completar, reiniciar y abandonar prácticas.
- [x] 3.3 Revisar callers y writers de progreso y retirar únicamente rutas duplicadas demostrablemente superseded por la nueva entrada; verificar ausencia de efectos sobre `localStorage` de progreso y conservar la ruta clásica de Aprende.

## 4. Documentación y trazabilidad

- [x] 4.1 Actualizar `docs/USER_EXPERIENCE.md`, `docs/LEARNING_MODEL.md` y `docs/DECISIONS.md` para documentar la práctica opcional, su orientación explícita y su aislamiento; verificar coherencia con las deltas OpenSpec.
- [x] 4.2 Actualizar `docs/TRACEABILITY.md` con el mapeo Request #12 → requisitos → tests unitarios/E2E, incluyendo casos negativos y límites; verificar que cada escenario Gherkin tiene evidencia prevista.
- [x] 4.3 Confirmar que no cambian base path, Pages, DNS, proxy, workflows, API, otros repositorios ni `silverman.pro`; verificar el diff limitado al Change y al frontend/documentación autorizados.

## 5. Validación local y cierre

- [x] 5.1 Preparar Fola con `npm ci` cuando corresponda y `npm run prepare:fola`, verificando SHA-256 `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929` y manifiesto de 490 clips sin sustituciones.
- [x] 5.2 Integrar tests unitarios en `npm test` y ejecutar `npm run test`, verificando motor matemático, aislamiento, navegación y regresiones existentes con resultados reales registrados.
- [x] 5.3 Integrar tests de navegador en `npm run test:e2e` y ejecutarlos con Chromium local, verificando interacción observable, teclado, responsive, `3×2`/`2×3`, grupos desiguales, `1×1`/`10×10`, retorno y fallback.
- [x] 5.4 Ejecutar `npm run build:pages` y validar que el artefacto conserva la allowlist; si cambian métricas, ejecutar `npm run test:metrics` solo en modo local sin acceso remoto.
- [x] 5.5 Ejecutar validación OpenSpec local del Change y registrar comandos, conteos, escenarios, archivos y capturas locales de UI cuando aplique; preparar el PR exclusivamente de `Pilopia/multiplo` sin despliegues ni workflows remotos.
