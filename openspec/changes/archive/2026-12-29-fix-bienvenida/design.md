## Decisions

- Portada y mapa son vistas del mismo documento; conservan la navegación, preferencias y aislamiento de perfiles existentes.
- La estrella usa el SVG existente como base y agrega un guiño localizado al recurso de portada. El giro y la invitación del control respetan `prefers-reduced-motion`.
- Play no inicia una sesión. Mundo Manzana reutiliza `startAdventure` con la configuración existente de la tabla del 1. Las pruebas de entradas antiguas se actualizan al recorrido real del mapa cuando sus escenarios prueban la aventura.
