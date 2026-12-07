# Spec Delta

## ADDED Requirements

### Requirement: Mantiene integración canónica sin modificar infraestructura

La integración del cliente SHALL tratar `https://api.pilopia.com` como único destino canónico simulado para #5, no SHALL crear backend propio ni modificar Worker, D1, Pages, DNS, proxy, workflows, base path o sitios históricos. La configuración local SHALL poder sustituir el destino por un mock sin abrir un dominio público.

#### Scenario: Configuración offline conserva el destino activo y el rollback aislado
- **GIVEN** se inspecciona el artefacto y la configuración sin conexión
- **WHEN** se busca el destino de métricas
- **THEN** el único destino activo por defecto es la API canónica o el mock inyectado, sin prefijo físico `/multiplo/` impuesto por el servidor local; la ruta legado `/api/metrics` puede conservarse únicamente como rollback aislado, sin fallback automático ni uso activo

#### Scenario: Cambios de métricas no despliegan infraestructura
- **GIVEN** se prepara este Change
- **WHEN** se ejecutan validaciones locales
- **THEN** no se invocan workflows remotos ni se modifican Worker, D1 o el artefacto de publicación fuera de los archivos necesarios del frontend

### Requirement: Documenta capacidad técnica y exclusiones de privacidad

La documentación del producto SHALL distinguir métricas anónimas agregadas, deshabilitadas por defecto y sujetas a autorización operativa, de telemetría infantil identificable, que permanece excluida. No SHALL presentar la activación productiva, el corte productivo o la aprobación jurídica como evidencia de este Change.

#### Scenario: Documentación no promete activación real
- **GIVEN** se revisan MVP y visión del producto
- **WHEN** se describe la capacidad de métricas
- **THEN** se declara la separación anónima y no se afirma envío real, corte productivo ni tratamiento infantil autorizado
