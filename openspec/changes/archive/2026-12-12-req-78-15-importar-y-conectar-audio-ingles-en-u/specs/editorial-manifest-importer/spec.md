# Spec Delta

## ADDED Requirements

### Requirement: Importa y valida el lote aprobado de audio en-US

El importador SHALL incorporar exactamente los 641 registros `en-US` aprobados por el TSV canónico y la carpeta editorial aprobada, reutilizando el contrato de manifiesto existente. Para cada registro SHALL validar ID, texto exacto, contexto, decodificación, hash, duración y ruta local, sin volver a contar el inventario global.

#### Scenario: Lote en-US válido

- **DADO** el TSV canónico y un fixture local de los 641 recursos aprobados
- **CUANDO** se ejecuta el importador en modo validación
- **ENTONCES** cada registro queda asociado a su ID, texto, contexto, hash, duración y ruta local, y el lote se acepta sin modificar registros de `es-419`, `pt-BR` u otros idiomas

#### Scenario: Registro en-US inconsistente

- **DADO** un registro cuyo ID, texto, contexto, decodificación, hash, duración o ruta no coincide con la fuente aprobada
- **CUANDO** se valida el lote
- **ENTONCES** la validación falla para ese registro y el diagnóstico identifica exactamente la URL de origen disponible, el ID, el locale `en-US` y el error concreto

### Requirement: Mantiene separadas las fuentes editoriales y el QA local

La obtención editorial del TSV SHALL ser independiente de la carpeta de audio, mientras que las pruebas SHALL usar fixtures locales sintéticos o recursos aprobados ya presentes y red externa bloqueada. El proceso SHALL no producir, sintetizar ni transcribir audio.

#### Scenario: QA sin acceso externo

- **DADO** un fixture local de manifiesto y recursos `en-US`
- **CUANDO** se ejecutan las validaciones del Change
- **ENTONCES** no se contactan Drive, la URL pública, la API común ni otro destino externo, y no se generan archivos ficticios para reemplazar audios faltantes
