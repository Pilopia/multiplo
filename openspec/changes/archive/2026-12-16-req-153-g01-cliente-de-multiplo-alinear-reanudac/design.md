# Design

## Context

El cliente ya centraliza las solicitudes de progreso en `js/progress-sync.js` y mantiene producción en la base pública configurada por defecto. La operación `resume` es el único consumidor que todavía incluye el identificador de sesión en su segmento de URL. La motivación y el alcance contractual están en `proposal.md`; este diseño se limita a la corrección del consumidor y a su evidencia local/staging.

## Goals / Non-Goals

**Goals:**

- Construir la URL canónica de `resume` con el perfil y producto activos, sin `sessionId` en la ruta.
- Mantener el transporte inyectable para mocks locales y para staging, sin cambiar el origen público predeterminado.
- Conservar la semántica de errores: la respuesta remota no debe destruir ni sustituir el checkpoint local, y la recuperación remota sigue siendo voluntaria.
- Probar la ruta anterior como regresión negativa y la ruta contractual como caso positivo.

**Non-Goals:**

- No cambiar API, OpenAPI, backend, infraestructura, Pages, workflows ni DNS.
- No migrar la recuperación local a remoto por defecto ni introducir reintentos, sesiones nuevas o reconciliación histórica.
- No corregir el diagnóstico independiente del 404 CSRF ni inventar aliases del endpoint.

## Decisions

1. **Ajustar solo el adaptador de reanudación.** Se conservarán el transporte común, la validación de contexto y el manejo de respuestas existente; cambiar la composición de la ruta evita alterar las operaciones de resumen, eventos, creación o checkpoint.

2. **Mantener la configuración de origen fuera del consumidor.** El origen se seguirá resolviendo por la configuración existente: producción conserva `https://api.pilopia.com` y las pruebas pueden inyectar un origen local/staging (`MULTIPLO_STAGING_URL` o la configuración equivalente). No se añadirá una URL LAN como default.

3. **Validar contrato mediante transporte observable.** La prueba positiva capturará método, URL y parámetros sin red externa; la negativa demostrará que la ruta con `sessionId` no satisface el transporte contractual. La respuesta de prueba usará únicamente la forma fijada en la evidencia OpenAPI disponible para el cambio.

4. **Fallos son no destructivos.** Un `404`, ausencia de sesión, `401/403/423/429` o error de red se propaga como estado de la operación sin limpiar el checkpoint local ni habilitar sincronización. Esto mantiene la recuperación local como fallback y respeta consentimiento.

## Risks / Trade-offs

- [El contrato puede rechazar parámetros o una forma de respuesta distinta de la asumida] → fijar en la prueba de contrato la evidencia OpenAPI vigente y no aceptar aliases ni campos inventados.
- [Una prueba staging podría apuntar accidentalmente a producción] → exigir origen explícito de staging, bloquear tráfico externo en QA local y afirmar que la URL observada no es `https://api.pilopia.com` cuando se ejecuta el perfil staging.
- [La respuesta remota podría pertenecer a otro contexto] → conservar la validación de perfil, producto y sesión, rechazando la respuesta sin mutar estado local.

## Migration Plan

No hay migración de datos ni cambio de servidor. En Apply se actualizará el consumidor y sus pruebas; en Verify se ejecutarán las pruebas locales con red externa bloqueada y se dejará preparada la variante `e2e-staging` para que CI la ejecute contra el SHA fusionado, sin despliegue manual.
