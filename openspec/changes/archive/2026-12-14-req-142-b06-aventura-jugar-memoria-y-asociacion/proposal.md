# Proposal

## Why

La familia Memoria/asociación ya está declarada en el catálogo de actividades, pero Aventura todavía no ofrece una interacción verificable que obligue a descubrir equivalencias entre grupos, sumas y productos. B06 corrige el hallazgo H-PED-03 con tarjetas revelables y pares confirmados, manteniendo la actividad breve, accesible y no evaluable.

## What Changes

- Integrar en Aventura una actividad de memoria/asociación con tres relaciones explícitas: grupo↔suma, suma↔producto y operación↔producto.
- Presentar tarjetas inicialmente ocultas que se revelan mediante acciones del niño; el grado inicial contiene exactamente dos pares sin parejas ya resueltas.
- Distinguir los grados por cantidad de pares: 2, 3 y 4, con generación determinista y sin mostrar las parejas antes de la interacción.
- Confirmar dos tarjetas reveladas como intento de par; si son incompatibles, devolverlas a estado disponible sin consumir ni resolver ningún par; si son compatibles, asociarlas y retirarlas de la búsqueda.
- Permitir navegación y confirmación mediante teclado, toque y clic, con foco y feedback textual accesibles, sin depender de color, sonido, velocidad o memoria como criterio de corrección matemática.
- Permitir avanzar únicamente cuando todos los pares del grado estén completos, conservando la actividad como práctica contextual fuera de dominio, estrellas y desbloqueos.
- Añadir pruebas negativas y positivas de contrato y un E2E local desde `Jugar`/`Continuar`, con acciones visibles del niño, red externa bloqueada, captura o clip y compatibilidad con `MULTIPLO_STAGING_URL` para la etapa posterior a PR1.
- Mantener la semántica `a×b = a grupos de b`, los factores 1–10, el juego invitado, el fallback textual/audio, la publicación y la infraestructura existentes.

## Capabilities

### New Capabilities

- Ninguna.

### Modified Capabilities

- `openspec/specs/optional-sums-patterns-practice`: especificar la actividad de Memoria/asociación, sus relaciones, grados por cantidad de pares, revelado y validación de pares.
- `openspec/specs/adventure-continuous-orchestration`: especificar la presentación de B06 dentro de Aventura, el avance condicionado a completar pares y la conservación del resultado no evaluable.
- `openspec/specs/qa-accessibility-experience-regressions`: añadir QA negativa/positiva para pares incompatibles y compatibles, teclado, responsive, avance único y ausencia de tráfico externo.

## Impact

- Afecta el catálogo/payload y la tarjeta de interacción de Memoria/asociación dentro de Aventura, reutilizando la navegación y los controles accesibles existentes.
- Afecta validadores, pruebas unitarias/contractuales y E2E de navegador; la evidencia debe incluir semillas, comandos, resultados, SHA, revisión independiente y captura o clip del recorrido.
- No requiere API, backend, migraciones, cuentas, datos personales, audio nuevo, dependencias externas, cambios de publicación ni despliegue.
