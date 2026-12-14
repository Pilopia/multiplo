# Proposal

## Why

La aventura ya selecciona familias y plantillas de forma determinista, pero varias actividades evaluables generan sus números sin vincularlos al objetivo habilitado. Eso permite que una actividad presentada como práctica de una tabla use factores, grupos, pasos o pares ajenos y puede contaminar la evidencia del objetivo. Request #144 / B08 corrige esa frontera después de #135, manteniendo intactos los planes v2 ya persistidos.

## What Changes

- Ajustar la generación de actividades evaluables nuevas en `js/adventure-orchestrator.js` para que cada payload represente el objetivo `tabla-N` habilitado.
- Para multiplicación, usar la tabla activa como factor dirigido y conservar la semántica `a×b = a grupos de b`.
- Para agrupaciones y sumas repetidas, representar la tabla activa como número de grupos o tamaño según la consigna y el contrato de la plantilla.
- Para series y patrones vinculados a tablas, derivar el paso de la tabla activa y mantener una solución única dentro de los límites del catálogo.
- Para asociación/memoria, derivar el par grupo-suma, suma-producto u operación-producto del mismo objetivo.
- Marcar o excluir una actividad de repaso cuando no comparte el objetivo habilitado, de modo que no sea acreditable como práctica del objetivo actual.
- Preservar semilla, versión, razones de selección, forma serializada y recuperación de planes de aventura v2 existentes.
- Añadir pruebas negativas que reproduzcan la selección fuera de objetivo y pruebas positivas para 100 semillas de tablas 2 y 5, además de regresión de recuperación v2.
- Documentar la evidencia local previa a PR1 y la prueba E2E de navegador si la integración visible requiere cambios; no desplegar ni llamar servicios externos.

## Capabilities

### New Capabilities

<!-- No se introduce una capacidad independiente; el comportamiento pertenece al orquestador existente. -->

### Modified Capabilities

- `adventure-continuous-orchestration`: limitar la selección y el payload de actividades evaluables nuevas al objetivo matemático habilitado, separando repaso no coincidente de la acreditación.
- `question-round-engine`: precisar que una actividad evaluable solo puede alimentar evidencia del objetivo cuando su payload comparte el objetivo habilitado; los planes v2 recuperados conservan su plan original.

## Impact

- Código principal: `js/adventure-orchestrator.js` y los generadores locales invocados por él en `js/activity-catalog.js` y módulos de familias, solo donde sea necesario para pasar el objetivo dirigido.
- Pruebas: nuevas pruebas unitarias de selección/payload y regresión de persistencia; E2E local Chromium/Puppeteer únicamente si la ruta normal de aventura queda afectada.
- Compatibilidad: no cambia `ADVENTURE_PLAN_VERSION` ni el esquema del plan/checkpoint v2; la corrección se aplica únicamente al crear planes nuevos.
- Sin cambios de API, infraestructura, Pages, workflows, almacenamiento durable, red externa, datos infantiles o despliegue.
