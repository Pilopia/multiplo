# Spec Delta

## MODIFIED Requirements

### Requirement: La matriz asocia eventos de aventura a locuciones canónicas

La documentación editorial SHALL cubrir cada evento de aventura existente de saludo, regreso, fase, plantilla de #52, pista, acierto, error, estrategia, reto, omisión y cierre, y SHALL exportar una fila con evento, plantilla, locale, ID canónico, texto equivalente, contexto y estado. Además SHALL cruzar las familias, fases, retos, logros y vestuario realmente existentes con los manifiestos `es-419`, `pt-BR` y `en-US`, distinguiendo `covered`, `missing`, `extra`, `invalid` y `not-applicable`. La resolución SHALL consumir los contratos reales de #53 y el TSV canónico como insumo editorial independiente, sin sustituir el texto visible ni generar clips.

#### Scenario: Mapea un evento existente
- **DADO** un evento real de aventura y una fila editorial válida de su locale activo
- **CUANDO** se valida y exporta la matriz
- **ENTONCES** la fila conserva el evento, plantilla, locale, ID canónico, texto equivalente, contexto y estado, sin modificar el texto de UI ni crear audio

#### Scenario: Conserva los límites de audio durante el mapeo
- **DADO** el inventario aprobado y las referencias editoriales del TSV y de la carpeta MP3
- **CUANDO** se prepara o valida la matriz
- **ENTONCES** no se cuentan nuevamente los MP3, no se descargan ni reproducen, no se producen ni sintetizan clips y el transporte o integridad de MP3 queda fuera hasta #75–78

#### Scenario: Registra cobertura pendiente por locale
- **DADO** un evento real sin clip, con ID extra o con una entrada inválida en uno de los tres manifiestos
- **CUANDO** se cruza la matriz real
- **ENTONCES** se registra evento, locale, ID disponible y error concreto, se marca la cobertura pendiente o discrepante y no se certifica como completa
