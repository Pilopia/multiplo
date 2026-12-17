# trilingual-acceptance-verdict-qa Specification

## Purpose

Define el gate de aceptación integral H04 para emitir tres dictámenes independientes por idioma (`es-419`, `pt-BR`, `en-US`) y un dictamen global sobre el mismo SHA candidato del frontend y el SHA/versión de Pilopia API staging, verificando las nueve combinaciones de perfil e idioma y el aislamiento estricto frente a producción.

## Requirements

### Requirement: Matriz de aceptación de nueve combinaciones con entrada normal y datos sintéticos
La suite de aceptación H04 SHALL ejecutar en navegador real desde la entrada normal de la aplicación, sin sustituir las acciones del usuario por llamadas directas a módulos internos, las nueve combinaciones obligatorias de perfil e idioma (`niño`, `familia` y `colegio` con alumno sintético, cada uno en `es-419`, `pt-BR` y `en-US`), utilizando únicamente cuentas y perfiles sintéticos autorizados (`docs/staging-test-accounts.md`).

#### Scenario: Recorrido completo de las nueve combinaciones con datos sintéticos
- **WHEN** se ejecuta la suite de aceptación sobre un candidato con sus nueve combinaciones (`niño`, `familia`, `colegio` × `es-419`, `pt-BR`, `en-US`) usando acciones visibles de UI y cuentas sintéticas
- **THEN** se registran exactamente nueve evidencias independientes de perfil e idioma con capturas de pantalla y trazas de comandos, entorno y resultado

#### Scenario: Combinación faltante o intento de sustitución por datos reales
- **WHEN** falta cualquiera de las nueve combinaciones obligatorias o se detecta una credencial fuera del inventario sintético autorizado
- **THEN** la combinación afectada se registra como fallida o pendiente y el dictamen global resulta `NO APTO`

### Requirement: Emisión de tres dictámenes por idioma y un dictamen global ligados al mismo candidato
El evaluador de aceptación SHALL construir la matriz `criterio → prueba → evidencia → dictamen` y emitir tres dictámenes separados (`es-419`, `pt-BR`, `en-US`) más un dictamen global, vinculando obligatoriamente todas las evidencias al mismo SHA del frontend candidato y registrando el SHA/versión del servidor Pilopia API staging y la evidencia cruzada de contrato (`Pilopia/pilopia-api#62`, `#63`, `#64`, `#65`).

#### Scenario: Emisión coherente de tres dictámenes por idioma y dictamen global APTO
- **WHEN** los tres idiomas cumplen todos los criterios obligatorios de las nueve combinaciones, las evidencias locales/staging pertenecen al mismo SHA candidato del frontend y el servidor staging reporta su SHA/versión y rutas operativas
- **THEN** el evaluador emite dictamen `APTO` para `es-419`, `pt-BR` y `en-US` y dictamen global `APTO` detallando ambos SHA, comandos y evidencias

#### Scenario: Desajuste de SHA entre evidencia y candidato
- **WHEN** al menos una evidencia o dictamen parcial corresponde a un SHA distinto del candidato evaluado o carece de identificación de candidato
- **THEN** el dictamen global resulta `NO APTO` indicando explícitamente el desajuste de SHA, aunque las suites automatizadas previas estén en verde

### Requirement: Verificación real de rutas de staging sin sustitución por mocks y propagación de NO APTO / BLOQUEADO
En ejecución contra staging (`MULTIPLO_STAGING_URL`), la verificación SHALL comprobar `/api/v1/health/ready` y cada ruta real requerida de autenticación, perfil y sincronización en `http://192.168.0.194:8104` sin sustituir ninguna ruta faltante o fallida por mocks; salud `200` por sí sola SHALL NOT considerarse suficiente si una ruta requerida responde `404` o falla.

#### Scenario: Ruta requerida de staging indisponible aunque health ready responda 200
- **WHEN** `/api/v1/health/ready` responde `200` en staging pero una ruta real requerida de identidad, perfiles o progreso responde `404` o error
- **THEN** el evaluador prohíbe sustituirla con mocks, marca la capacidad como no disponible y emite dictamen global `NO APTO` / `BLOQUEADO` detallando la ruta fallida

#### Scenario: Criterio obligatorio fallido o no ejecutado
- **WHEN** cualquier criterio obligatorio de la matriz falla o permanece sin ejecutar
- **THEN** el dictamen del idioma afectado y el dictamen global resultan `NO APTO`, detallando lo pendiente aunque otras suites automatizadas pasen

### Requirement: Aislamiento de red pre-PR1 frente a e2e-staging post-PR1
Antes del merge de PR1 (`env -u MULTIPLO_STAGING_URL`), la suite SHALL ejecutarse únicamente contra el servidor local del worktree y un servidor API sintético local inyectado, bloqueando red externa, `192.168.0.194`, GitHub Pages y `https://api.pilopia.com`. Cuando se ejecute en `e2e-staging` con `MULTIPLO_STAGING_URL`, SHALL dirigir el navegador únicamente a `http://192.168.0.194:8101` y `http://192.168.0.194:8104` (vía `window.__MULTIPLO_API_BASE_URL`), rechazando cualquier solicitud a `localhost`/`127.0.0.1`, GitHub Pages o `https://api.pilopia.com`.

#### Scenario: Validación local pre-PR1 con red externa y staging LAN bloqueados
- **WHEN** se ejecuta `npm run test:req164:e2e` en el worktree sin `MULTIPLO_STAGING_URL`
- **THEN** las solicitudes del navegador permanecen aisladas al servidor local del worktree y al API sintético local, sin contactar `192.168.0.194`, GitHub Pages ni `https://api.pilopia.com`

#### Scenario: Tráfico prohibido a producción, Pages o localhost en modo staging
- **WHEN** en modo `staging` el navegador intenta solicitar recursos a `localhost`, `127.0.0.1`, GitHub Pages o `https://api.pilopia.com`
- **THEN** la solicitud es abortada y registrada como violación de aislamiento, emitiendo dictamen global `NO APTO`

### Requirement: Pruebas negativa y positiva reproducibles y trazabilidad documental
La entrega SHALL incluir al menos una prueba negativa reproducible que falle ante evidencia incompleta, desajuste de SHA, tráfico prohibido o ruta staging indisponible, una prueba positiva que valide la emisión completa de dictámenes, la integración en `package.json` (`test:req164:unit`, `test:req164:e2e`, `test:req164:e2e:staging`, `test:unit`, `test:e2e`, `test:e2e:staging`) y el registro de la matriz en `docs/QUALITY_AND_VALIDATION.md` y `docs/TRACEABILITY.md`, sin modificar workflows ni infraestructura de despliegue.

#### Scenario: Prueba negativa reproducible y documentación actualizada
- **WHEN** se ejecutan `npm run test:req164:unit` y `npm run test:req164:e2e`
- **THEN** la prueba negativa falla deterministamente ante criterios incumplidos, la prueba positiva verifica las 9 combinaciones y los 4 dictámenes (3 por idioma + 1 global), y los documentos de calidad y trazabilidad reflejan los comandos, dependencias y límites del entorno
