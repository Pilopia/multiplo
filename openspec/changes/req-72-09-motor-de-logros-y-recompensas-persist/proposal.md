# Proposal

## Why

Múltiplo necesita convertir los hitos de la aventura en una recompensa local, persistente y amable, sin confundir una estrella lúdica con evidencia matemática ni condicionar el acceso educativo. El Request #72 habilita el incremento A05 después de #71 para que los logros se otorguen una sola vez, sobrevivan a recargas y permanezcan aislados por perfil.

## What Changes

- Introducir un catálogo versionado de cinco logros configurables: primer ciclo, tres representaciones, refuerzo tras dificultad, patrones en dos ciclos y cinco ciclos variados.
- Asociar los cinco logros, en ese orden, con gafas, sombrero, zapatos, capa y armadura/traje; cada logro otorga un accesorio una sola vez mediante un ID estable.
- Persistir por namespace de perfil las estrellas cosméticas, logros cumplidos, insignias y desbloqueos, conservando desbloqueos no regresivos y evitando duplicados ante el mismo evento.
- Mantener separadas las estrellas históricas cuando cambie la representación, y separar recompensas cosméticas de evidencia, dominio, acceso educativo y progreso matemático.
- Permitir que un niño sin logros continúe accediendo al contenido completo, sin presión, castigos ni bloqueos educativos.
- Reutilizar reglas y transiciones documentadas por la aventura y el motor existente cuando correspondan; no introducir moneda, compras, velocidad, ranking, rachas, expiración, vestuario visual ni audio nuevo.
- Cubrir persistencia, aislamiento por perfil, recarga y procesamiento idempotente con pruebas locales, mocks y datos sintéticos.
- Sustituir exclusivamente el fragmento de recompensas correspondiente de #55, después de integrar #71; no reabrir #53 ni interpretar referencias históricas como gates adicionales.

## Capabilities

### New Capabilities

- `persistent-achievements-rewards`: catálogo de logros, insignias, estrellas cosméticas y accesorios con IDs estables, otorgamiento idempotente, persistencia por perfil y acceso sin presión.

### Modified Capabilities

No se modifican los requisitos de las capacidades existentes. La nueva capacidad consume sus eventos y estados sin reinterpretar ni mutar las reglas de progresión o del historial; cualquier integración necesaria se especificará como contrato de la nueva capacidad.

## Impact

- Afecta el estado local del frontend/PWA, sus namespaces de perfil, el catálogo de progresión y los consumidores de eventos de ciclo, representaciones, dificultad y patrones.
- Requiere adaptar los contratos y pruebas locales de persistencia, aislamiento, migración e idempotencia; no requiere backend propio, API común, base de datos remota ni cambios de infraestructura.
- La validación será local con red externa bloqueada, mocks y datos sintéticos. No se despliega ni se modifica Pages, DNS, Cloudflare, workflows, base path, otros repositorios o mini me.
- La entrega queda trazada al Request #72, a AI-05 y a la dependencia FIFO inmediata de #71, con un único Change y un PR por issue.
