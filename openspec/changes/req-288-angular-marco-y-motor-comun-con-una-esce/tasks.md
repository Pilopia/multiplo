# Tasks

## 1. Base Angular y contrato común

- [x] 1.1 Crear el checkout/esqueleto Angular local y su arranque aislado, sin tocar Pages, workflows, backend, sesión, persistencia ni base path; verificar con `npm --prefix frontend run build` y una inspección de `git diff --name-only` que solo aparecen rutas del piloto.
- [x] 1.2 Implementar el contrato de operación, el motor único de fases y la separación entre evaluación y presentación; verificar con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js --test-name-pattern='motor|operación'` que las transiciones y señales no duplican reglas comunes.

## 2. Marco responsive y acciones compartidas

- [x] 2.1 Implementar el marco azul adaptable con encabezado, firma «Pilopia», foco, «Volver después» y fila reservada de «Continuar», sin altura exterior rígida; verificar con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js --test-name-pattern='marco|continuar|volver'` las posiciones y estados enfocable/no enfocable.
- [x] 2.2 Implementar `scrollMode: 'none' | 'content'`, desplazamiento exclusivo del panel central, señal discreta y respaldo de teclado/toque/arrastre; verificar con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js --test-name-pattern='scroll|arrastre'` que no se recorta contenido ni se desplaza el marco.

## 3. Adaptador de Manzana 1 × 4

- [x] 3.1 Inventariar y conectar únicamente los assets y clips existentes para el cerdo, comparando la implementación de referencia `8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7`; verificar con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js --test-name-pattern='assets|SHA|1 × 4'` que no se crean audios ni se habilitan 4 × 1 u otras escenas.
- [x] 3.2 Implementar las fases de consigna/repetición, interacción editable, corrección, explicación, conteo sincronizado, pregunta, error, acierto y continuación a través del motor común; verificar con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js --test-name-pattern='cerdo|conteo|corregir|acierto'` que el error no salta de ronda y el acierto habilita Continuar.
- [x] 3.3 Integrar audio opcional, cancelación entre fases y fallback textual/visual cuando el clip falla o está apagado; verificar con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js --test-name-pattern='audio|silencio|fallback'` que la partida nunca espera indefinidamente al audio.

## 4. Acceso local y documentación del piloto

- [x] 4.1 Exponer una entrada local directa a la única escena implementada con datos sintéticos y sin destinos sin implementar; verificar con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js --test-name-pattern='acceso|sintético|destino'` que no aparecen enlaces a otras escenas ni credenciales reales.
- [x] 4.2 Documentar en README los comandos exactos de instalación/arranque, URL local, recorrido breve, locuciones/efectos, SHA `8fcb76a5d64350c2e5e9919228a4e19bd8b27cf7`, resultados automatizados y la pausa antes de #289/Staging LAN; verificar el documento con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js --test-name-pattern='README|SHA|recorrido'`.

## 5. E2E local del Change

- [x] 5.1 Crear la suite de navegador Change-scoped para todas las fases del cerdo, incluyendo error/corrección/acierto, protección contra toque residual y estabilidad del marco; verificar con `node --test --test-concurrency=1 tests/request-288-angular-marco-y-motor-comun-e2e.test.js --test-name-pattern='piloto|marco|corrección|toque residual'` usando el ejecutor de navegador configurado y servidor local.
- [x] 5.2 Extender esa suite a ES, EN y PT, móvil estrecho/escritorio, audio activo/apagado, texto ampliado y `scrollMode` `none`/`content`; verificar con `node --test --test-concurrency=1 tests/request-288-angular-marco-y-motor-comun-e2e.test.js --test-name-pattern='idioma|viewport|audio|scroll'` con red externa bloqueada y datos sintéticos.

## 6. Integración y evidencia pre-PR

- [x] 6.1 Comparar el piloto Angular contra la referencia SHA y retirar solo la ruta duplicada 1 × 4 demostrada como sustituida, conservando rutas de escenas fuera de alcance; verificar con `node --test tests/request-288-angular-marco-y-motor-comun-unit.test.js` y repetir `node --test --test-concurrency=1 tests/request-288-angular-marco-y-motor-comun-e2e.test.js` después del retiro. No había una ruta autónoma duplicada demostrable en el checkout legacy; se conservaron sus escenas fuera de alcance.
- [x] 6.2 Registrar comandos, resultados, viewport/idioma/audio/scroll probados y límites en el informe local de la rama; verificar que el informe declara explícitamente que no hubo Staging LAN, producción, Pages, backend ni fusión y que se espera el visto bueno local de Silverio.
