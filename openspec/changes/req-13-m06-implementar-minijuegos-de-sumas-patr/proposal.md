# Proposal

## Why

Mundo 1 ya ofrece la ronda clásica y la práctica opcional de agrupaciones, pero aún no permite practicar de forma breve la relación entre suma repetida, conteo por intervalos y patrones aritméticos. Este incremento añade variedad voluntaria para reforzar esas ideas sin convertir las actividades en evaluación, sin castigos y sin alterar el progreso de la ronda clásica.

## What Changes

- Añadir al catálogo habilitado de Mundo 1 una superficie de minijuegos opcionales con tres tipos de actividad: completar una suma repetida, completar un conteo por intervalos e identificar el término siguiente o faltante de un patrón aritmético regular.
- Generar actividades localmente con semilla inyectable, dentro de los límites 1–100, con exactamente tres alternativas distintas y una única respuesta correcta.
- Garantizar soluciones únicas y datos suficientes: un sumando o término faltante, pasos de conteo entre 1 y 10, y patrones aritméticos de paso positivo visible o deducible.
- Mostrar objetivo, dificultad configurable y una explicación visual o textual, reutilizando los recursos, la voz Fola y el texto de respaldo existentes.
- Mantener las actividades separadas de la demostración y de las cuatro preguntas evaluables: los errores permiten reintentar o salir sin sanción, y el primer intento queda como evidencia local separada sin otorgar estrellas ni desbloqueos.
- Conservar sin cambios la generación, evaluación, puntuación, progreso, desbloqueos y reglas de la ronda clásica.
- Actualizar exclusivamente la documentación normativa afectada de `docs/MVP.md` y `docs/PRODUCT_VISION.md`, además de la trazabilidad y artefactos OpenSpec correspondientes, para describir los tres minijuegos autorizados.
- No introducir backend, servicios externos, dependencias pesadas, IA en runtime, audio nuevo, telemetría, infraestructura ni cambios de publicación.

## Capabilities

### New Capabilities

- `optional-sums-patterns-practice`: actividades opcionales de sumas repetidas, conteo por intervalos y patrones aritméticos, con generación determinista, alternativas únicas, explicación y aislamiento del progreso evaluable.

### Modified Capabilities

<!-- No existing capability requirements change. Compatibility with the canonical
     catalog, classic round, and grouping practice is specified as part of the
     new optional practice capability. -->

## Impact

- **Producto/UI:** navegación de Mundo 1, vista reutilizable de actividad opcional, controles de alternativas, explicación y estados de reintento/salida; debe seguir siendo usable por toque, clic y teclado en los tamaños responsive existentes.
- **Motor local:** nuevo generador/evaluador de actividades con semilla inyectable y validación de rangos, unicidad y suficiencia; almacenamiento local separado para evidencia del primer intento, tolerante a fallos y sin mutar `multiplo_progression_v1`.
- **Contenido/documentación:** delta OpenSpec, Gherkin en español, trazabilidad y actualización acotada de MVP y visión; se preservan las restricciones históricas no afectadas.
- **QA:** pruebas unitarias de catálogo, límites, huecos iniciales/internos/finales, pasos 1 y 10, múltiples semillas y regresión de la ronda clásica; pruebas de navegador local para navegación, explicación, reintento, salida, fallback y responsive. No se harán llamadas remotas ni despliegues.
