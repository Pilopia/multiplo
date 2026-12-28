## ADDED Requirements

### Requirement: Aprendizaje ordenado del 1 al 10 con objetos antes del repaso completo en Mundo Manzana

En la **Tabla del 1** (Mundo Manzana) dentro de Aventura, el sistema SHALL guiar primero el aprendizaje en orden de `1` a `10`, presentando para cada factor una acción concreta con objetos (integrando el puente `6 × 1 ↔ 1 × 6` en el factor `6`) seguida de la pregunta explícita `1 × n` sin revelar la respuesta, antes de habilitar el repaso final separado de las diez operaciones.

#### Scenario: Practicar cada factor en orden con acción y pregunta antes del repaso completo
- **GIVEN** un perfil nuevo que entra por **Nueva aventura** en Mundo Manzana
- **WHEN** recorre el aprendizaje de la Tabla del 1
- **THEN** juega en orden del factor `1` al `10`, realizando primero una acción concreta con platos y manzanas (o representación viable) seguida de la pregunta explícita `1 × n` del mismo factor sin mostrar el resultado antes de responder
- **AND** mantiene el puente `6 × 1 ↔ 1 × 6` integrado en el punto natural del factor `6`, sin ruta aparte ni repetición de la demostración
- **AND** solo al completar las diez parejas `acción → pregunta` accede al repaso final separado de las diez operaciones, con pista opcional tras error y resumen fiel a lo jugado

#### Scenario: Error, corrección y reanudación exacta sin perder el hilo
- **GIVEN** un perfil en móvil `360 × 740` (sin scroll horizontal ni vertical) en aprendizaje o en repaso
- **WHEN** responde mal, corrige, sale y vuelve por **Nueva aventura**
- **THEN** no pierde progreso ni salta el reto por error, conserva el punto exacto (factor, paso `acción`/`pregunta` o repaso) y el resumen refleja el recorrido realmente jugado sin alterar el dominio global

### Requirement: Audio coherente con la acción visible en Mundo Manzana y repaso

En **Mundo Manzana** y su repaso (`es-419`, `pt-BR` y `en-US`), el sistema SHALL resolver el audio por escena, fase y estado (`acción`, transición `acción → pregunta`, `error`, `pista` y `repaso`) usando únicamente clips aprobados que correspondan a la acción disponible, sin fallback a consignas viejas distintas y conservando solo texto cuando falte un clip.

#### Scenario: Instrucción pertinente en los factores 7 a 10 y ausencia de clip faltante
- **GIVEN** un recorrido de Tabla del 1 con sonido activo en `es-419`, `pt-BR` o `en-US`
- **WHEN** se reproducen las consignas de `1 × 7`, `1 × 8`, `1 × 9` y `1 × 10` (u otro estado sin clip específico)
- **THEN** el clip realmente reproducido y el texto visible indican exactamente la misma acción disponible y, si no hay elementos para unir, ningún clip pide unirlos
- **AND** cuando falta un clip que encaje, se muestra la consigna correcta en texto sin reproducir un audio equivocado ni generar archivos nuevos
