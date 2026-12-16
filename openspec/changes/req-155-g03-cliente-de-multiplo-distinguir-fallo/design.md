# Design

## Context

La superficie adulta usa el cliente de identidad existente y puede recibir respuestas HTTP contractuales o excepciones de transporte. La delta de `optional-identity-and-profile-access` define el comportamiento observable; este diseño limita la solución al consumidor, sus estados de UI y sus pruebas locales. El servidor, los endpoints, la publicación y el juego infantil quedan fuera del cambio.

## Goals / Non-Goals

**Goals:**

- Centralizar la traducción de respuestas previstas y fallos de red a estados de UI seguros y no técnicos.
- Mantener separado el estado remoto adulto del estado invitado local, de modo que un fallo remoto no cambie de contexto ni descarte progreso.
- Garantizar que el clasificador consuma solo metadatos permitidos y que la presentación/evidencia redacte secretos y URLs internas.
- Probar la entrada normal del adulto y el inicio normal de Aventura con stubs locales, capturando estado visible, solicitudes y almacenamiento.

**Non-Goals:**

- Cambiar el contrato de API, inventar endpoints, convertir 404 en un significado nuevo o corregir el backend.
- Añadir reintentos automáticos, recuperación de sesión nueva, sincronización, backend propio o telemetría.
- Modificar Pages, DNS, proxy, workflows, infraestructura o realizar despliegues.
- Sustituir la acción del niño por llamadas directas en las pruebas E2E.

## Decisions

1. **Clasificación por respuesta observable y tabla cerrada.** Mantener una tabla explícita para 401/403 (sesión no disponible), 423 (servicio/configuración no disponible), 429 (espera limitada) y errores de transporte (conexión). Un 404 histórico y cuerpos desconocidos se clasifican como indisponibilidad no determinada. Esto evita inferir la causa del backend. La alternativa descartada es mostrar el status o reutilizar el texto crudo de la respuesta.

2. **Estado de error separado de éxito y del contexto invitado.** El resultado del arranque remoto tendrá un estado no exitoso consumido por la superficie adulta; el fallback solo ofrece/permite volver a invitado y no activa sesión, perfil ni namespace adulto. La alternativa descartada es tratar cualquier respuesta parseable como éxito o reiniciar el flujo automáticamente.

3. **Redacción en el borde de presentación y registro.** La UI usa mensajes catalogados por estado y los logs/evidencias conservan solo una categoría segura y metadatos no sensibles. El cuerpo, tokens, CSRF, credenciales, códigos y URLs internas no se interpolan. La alternativa descartada es filtrar después de construir un mensaje técnico.

4. **Pruebas contractuales y de navegador con transporte local.** La prueba unitaria/contractual cubre la tabla de clasificación y la redacción; la E2E abre la aplicación desde su entrada habitual, intercepta el stub local, verifica que no hay éxito ni filtración y luego inicia Aventura como invitado. La red externa se bloquea y no se usa la URL pública ni la API real.

## Risks / Trade-offs

- [Risk] Un nuevo código contractual no esté en la tabla → Mitigación: degradar a indisponibilidad no determinada, no mostrar texto crudo y dejar una prueba de respuesta desconocida.
- [Risk] El fallback adulto termine modificando el contexto del niño → Mitigación: prueba E2E de namespace/progreso antes y después y transición explícita a invitado solamente.
- [Risk] Logs de desarrollo filtren un cuerpo de error → Mitigación: registrar categorías y metadatos allowlisted; probar con payload sintético que contenga secretos.
- [Risk] El navegador no permita completar una ruta real en entorno local → Mitigación: usar el executor Chromium configurado con servidor del worktree y stubs de transporte, sin reemplazar las acciones de usuario por llamadas de funciones.

## Migration Plan

No hay migración de datos ni cambio de contrato. El despliegue normal del PR incorpora el cliente; el rollback consiste en revertir el commit del cliente. La validación previa al PR1 será local y con red externa bloqueada. La ejecución E2E de staging queda para el workflow posterior autorizado y no se realiza manualmente en este Change.
