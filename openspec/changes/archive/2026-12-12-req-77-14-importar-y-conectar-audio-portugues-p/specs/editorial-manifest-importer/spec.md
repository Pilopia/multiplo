# Spec Delta

## ADDED Requirements

### Requirement: Importa el lote portugués aprobado sin recontarlo

El importador SHALL incorporar únicamente los 641 MP3 `pt-BR` aprobados por el TSV canónico y la carpeta autorizada, reutilizando el importador previo de #75/#76. Cada recurso SHALL validarse individualmente por ID, texto, contexto, decodificación, SHA-256, bytes, duración, formato y ruta; SHALL conservar el original y SHALL producir un manifiesto reproducible e idempotente por `locale` y `audio_id`.

#### Scenario: Lote pt-BR validado individualmente

- **DADO** el inventario aprobado de 1.923 MP3, 641 por idioma, y un TSV y conjunto local verificable de `pt-BR`
- **CUANDO** se importa el lote portugués
- **ENTONCES** se incorporan solo los 641 recursos aprobados que pasan la correspondencia y la integridad, sin volver a contar el inventario ni crear archivos ficticios

#### Scenario: Discrepancia portuguesa individual

- **DADO** un recurso `pt-BR` ausente, corrupto o con ID, texto, contexto, hash, duración o ruta discrepante
- **CUANDO** se procesa su fila
- **ENTONCES** se conserva el diagnóstico individual con URL, ID, locale y error exacto, se mantiene el texto portugués y no se usa un recurso de otro idioma

#### Scenario: Reimportación portuguesa reproducible

- **DADO** un lote `pt-BR` ya importado con originales y manifiesto
- **CUANDO** se ejecuta de nuevo con los mismos bytes y versión de catálogo
- **ENTONCES** los originales permanecen sin cambios, no aparecen duplicados y el manifiesto resultante es equivalente

### Requirement: QA del lote portugués permanece local y aislado

Las validaciones de este lote SHALL ejecutarse con fixtures locales, mocks, datos sintéticos y red externa bloqueada. No SHALL navegar a Drive, MP3, la API pública u otros sitios, no SHALL usar datos infantiles reales ni SHALL declarar transporte real o despliegue cuando la evidencia sea de fixture.

#### Scenario: Fixture con transporte bloqueado

- **DADO** un fixture `pt-BR` verificable y un mock de transporte bloqueado
- **CUANDO** se ejecuta la validación local
- **ENTONCES** se registra el bloqueo concreto, se distingue evidencia de fixture de importación real y el juego invitado continúa disponible
