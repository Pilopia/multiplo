# Spec Delta

## MODIFIED Requirements

### Requirement: Importa con origen conservado y confirmación separada

La importación SHALL requerir `consent:true`. La confirmación de eliminar el origen local SHALL ser una acción separada; el origen SHALL conservarse por defecto y solo podrá eliminarse después de confirmación explícita y respuesta exitosa. La acción Importar de la superficie adulta SHALL invocar la operación de importación existente únicamente cuando haya consentimiento adulto explícito y un único perfil autorizado seleccionado. Mientras la solicitud esté en curso, la acción SHALL quedar deshabilitada y activaciones adicionales SHALL producir una sola solicitud. La interfaz SHALL mostrar un estado en curso y el resultado real de éxito o error. Un error de API o de red SHALL conservar el progreso local, la cola y los rechazados, y SHALL NOT marcar los datos como sincronizados.

#### Scenario: Importación parcial no pierde el origen
- **GIVEN** una importación contiene eventos aceptados, duplicados y rechazados
- **WHEN** la API responde parcialmente
- **THEN** aceptados y duplicados salen de la cola, rechazados quedan para revisión y el origen local permanece hasta una confirmación posterior

#### Scenario: Segunda importación es idempotente
- **GIVEN** el mismo historial ya fue importado una vez
- **WHEN** se importa de nuevo con consentimiento
- **THEN** cada evento cuenta una sola vez y el resultado identifica los duplicados

#### Scenario: Importa una sola vez durante una solicitud en curso
- **GIVEN** existe consentimiento adulto válido, un único perfil autorizado seleccionado y datos locales importables
- **WHEN** el adulto activa Importar dos veces antes de que termine la primera solicitud
- **THEN** la interfaz realiza una sola llamada a la operación de importación, muestra el estado en curso y después muestra el resultado real de esa solicitud

#### Scenario: Sin consentimiento no realiza la llamada
- **GIVEN** hay un perfil seleccionado pero el adulto no ha confirmado el consentimiento
- **WHEN** intenta activar Importar
- **THEN** no se llama a la API, el progreso local permanece intacto y se muestra que falta consentimiento

#### Scenario: Fallo remoto conserva los datos locales
- **GIVEN** existe consentimiento válido y la operación de importación falla por HTTP o red
- **WHEN** termina el intento de importar
- **THEN** se muestra un error, los datos no se marcan como sincronizados y el progreso, la cola y los rechazados locales permanecen disponibles
