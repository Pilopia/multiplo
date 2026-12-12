# Spec Delta

## ADDED Requirements

### Requirement: Completa la cobertura de audio editorial en-US aprobada

El inventario inglés SHALL exponer cada uno de los 641 audios aprobados con su ID estable, texto y contexto editorial, referencia local y estado de validación. La completitud de audio SHALL depender de que todos los registros pasen las validaciones del manifiesto, sin cambiar la completitud textual existente ni habilitar sustituciones de locale.

#### Scenario: Cobertura inglesa completa

- **DADO** que los 641 registros `en-US` pasan la validación del manifiesto
- **CUANDO** se consulta la cobertura editorial inglesa
- **ENTONCES** cada evento inglés resoluble tiene su audio aprobado y la cobertura se marca completa solo para `en-US`, conservando intactos `es-419` y `pt-BR`

#### Scenario: Cobertura inglesa incompleta

- **DADO** que falta, es inválido o no coincide al menos un registro `en-US`
- **CUANDO** se consulta la cobertura editorial
- **ENTONCES** `en-US` no se marca completo para ese lote, el diagnóstico conserva el ID y locale afectados y el texto inglés equivalente sigue disponible
