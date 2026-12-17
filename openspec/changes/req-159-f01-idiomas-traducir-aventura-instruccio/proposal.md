# Proposal

## Why

La vista de Aventura y sus familias de actividades (instrucciones, fases, controles, errores, aciertos, pistas/ayudas, abandono y pantalla final) mantienen múltiples textos fijos en español en `js/app.js`, `js/agrupaciones.js`, `js/fola-adventure-text.js` e `index.html`, por lo que al seleccionar `pt-BR` o `en-US` solo cambia `<html lang>` y un subconjunto mínimo de etiquetas (hallazgo `H-I18N-01`). Este cambio completa la traducción trilingüe (`es-419`, `pt-BR`, `en-US`) de todos los estados infantiles de Aventura usando el catálogo i18n existente y conservando el plan, la posición, el progreso y los intentos activos al cambiar de idioma.

## What Changes

- Ampliar el catálogo tipado e inventario existente (`js/i18n-contract.js` y `js/i18n-inventory.js`) con claves en `es-419`, `pt-BR` y `en-US` para todos los estados infantiles de Aventura:
  - Encabezado, bienvenida/regreso infantil y fases de Aventura (`Calentamiento`, `Entrenamiento`, `Estiramiento` / equivalentes).
  - Consignas, etiquetas accesibles (`aria-label`), controles y ejemplos reales por familia de actividad (`multiplicacion` incluyendo representaciones B07/B10, `agrupaciones`, `sumas-repetidas`, `series-conteo`, `patrones`, `memoria-asociacion`), retos opcionales y salida segura.
  - Estados de retroalimentación (pendiente, error/reintento, acierto), ayudas/pistas (C02, B10 y ayuda de reto opcional), abandono/interrupción (`Volver después` y aviso de partida guardada) y pantalla final (`view-fin` y sus controles y resúmenes infantiles).
- Actualizar los consumidores de UI infantil de Aventura (`js/app.js`, `js/agrupaciones.js` y, cuando corresponda, el respaldo textual de `js/fola-adventure-text.js` / `index.html`) para resolver todos sus textos visibles y accesibles mediante `i18n`, eliminando cadenas fijas en español en esos flujos.
- Re-renderizar de forma reactiva la vista activa (`inicio`, `aventura`, `fin`) al cambiar de idioma (`onLanguageChange`), actualizando textos visibles y accesibles sin reiniciar el ciclo ni alterar `cycleId`, `activityIndex`, progreso, estrellas, evidencia ni intentos registrados.
- **Fuera de alcance:** no se producen ni modifican audios ni TTS/STT, no se traducen opciones adultas ni todo el portal, y no se modifica infraestructura, API ni despliegue.

## Capabilities

### New Capabilities

### Modified Capabilities
- `internationalization-contract`: Cubrir en `es-419`, `pt-BR` y `en-US` todas las claves de estados infantiles de Aventura (fases, consignas, controles, error, acierto, pistas, abandono y final) usando el catálogo e inventario existentes, y re-renderizar la UI activa al cambiar de idioma sin reiniciar la partida.
- `adventure-continuous-orchestration`: Resolver los textos visibles y accesibles de las fases, familias de actividades, ayudas, omisión, salida segura, abandono y cierre de Aventura mediante el catálogo trilingüe vigente (`es-419`, `pt-BR`, `en-US`), conservando intactos el ciclo, el índice, el progreso y los intentos ante cambios de idioma.

## Impact

- **Código afectado:** `js/i18n-contract.js`, `js/i18n-inventory.js`, `js/app.js`, `js/agrupaciones.js`, `index.html` (atributos/textos iniciales compatibles), y módulos auxiliares de Aventura si exponen etiquetas fijas (`js/fola-adventure-text.js`, `js/adventure-support.js`, `js/multiplication-representation-activity.js`, `js/pattern-activity.js`, `js/memory-association-activity.js`).
- **Pruebas afectadas:** nueva suite unitaria y E2E para Request #159 (prueba negativa previa al cambio y prueba positiva en los tres locales + cambio de idioma en caliente), además de verificación de regresión sobre `tests/i18n-contract.test.js`, `tests/editorial-contract.test.js`, `tests/request-67-portuguese-editorial.test.js`, `tests/request-68-english-editorial.test.js`, `tests/request-148-a04-e2e.test.js` y `tests/request-150-c02-e2e.test.js`.
- **Dependencias:** #148 (guardia de actividades obligatorias en A04) y #150 (secuencia de pista y alternativa C02).
