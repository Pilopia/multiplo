## Context

Pages publica únicamente `dist/pages`; el juego usa HTML, CSS y JavaScript estáticos.

## Goals / Non-Goals

**Goals:** metadata rastreable y tests del artefacto publicado.

**Non-Goals:** cambiar gameplay, marca visual, APIs o configuración de despliegue.

## Decisions

- Mantener el shell como HTML estático y añadir un bloque semántico oculto visualmente solo si la experiencia visual existente no expone ese contenido; no duplicar contenido visible.
- Generar JSON-LD fijo con información verificable del juego y URL pública.
- Ejecutar tests contra `dist/pages/index.html` después del build.

## Risks / Trade-offs

- Un motor de juego puede reemplazar nodos del documento → ubicar el fallback fuera del nodo raíz de montaje y comprobar el arranque normal.
