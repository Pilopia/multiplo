# Spec Delta

## ADDED Requirements

### Requirement: La guía comunica pista y cambio de estrategia con texto equivalente

La guía SHALL ofrecer texto breve, positivo y comprensible en español para la pista voluntaria y para la alternativa más fácil, sin regaño, castigo ni revelación directa de la respuesta. Cuando exista un recurso de audio aprobado podrá reproducirse de forma opcional y cancelable; si falta, falla o está silenciado, el texto y la interacción SHALL permanecer disponibles. La narración no SHALL alterar el nivel, el objetivo, el contador ni la evaluación.

#### Scenario: La pista tiene texto visible y no revela la respuesta
- **DADO** que el niño usa la pista de un ejercicio obligatorio
- **CUANDO** la guía presenta la ayuda
- **ENTONCES** muestra un mensaje textual de orientación compatible con el objetivo, sin mostrar directamente la solución, y deja el ejercicio utilizable

#### Scenario: El cambio de estrategia conserva el fallback textual
- **DADO** que el niño falla después de usar la pista y la guía ofrece una representación más fácil
- **CUANDO** el audio está silenciado, ausente o falla
- **ENTONCES** aparece el texto equivalente, el niño puede elegir la alternativa y no cambian nivel, recompensa ni dominio autónomo

