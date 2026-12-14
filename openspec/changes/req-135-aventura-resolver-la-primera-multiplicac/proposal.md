# Proposal

## Why

La entrada infantil normal de una aventura nueva muestra hoy el calentamiento y su propósito, pero permite avanzar sin resolver una actividad. Eso deja la primera multiplicación fuera de la experiencia jugable y contradice el contrato de que el niño pueda intentar, equivocarse y continuar solo después de acertar. El cambio acota esa corrección a la actividad de índice 0 en `warming`, para entregar un primer paso verificable sin certificar la aventura completa ni alterar las demás fases.

## What Changes

- Integrar en la tarjeta existente de Aventura un ejercicio de `multiplicacion-template-1` para la primera actividad `warming` de planes nuevos, usando la tabla activa y un segundo factor determinista entre 1 y 10.
- Generar y fijar tres opciones numéricas distintas entre 1 y 100, con una sola respuesta correcta; conservar operación, opciones y orden durante los reintentos.
- Validar respuestas únicamente al seleccionar una opción: un error conserva el ejercicio y anuncia reintento; un acierto fija el resultado, anuncia confirmación y habilita `Continuar`.
- Mantener `Continuar` deshabilitado antes del acierto y proteger también el manejador para que no avance en ese estado; tras un acierto permitir un único avance al siguiente índice del mismo plan sin arrastrar feedback.
- Exponer el orden infantil fase, consigna breve, operación, opciones, feedback y acciones, con controles nativos accesibles por toque y teclado, región de estado anunciable y sin dependencia del color.
- Añadir las nuevas cadenas mediante el mecanismo de localización existente para `es-419`, `pt-BR` y `en-US`, sin traducir masivamente el resto de la aplicación.
- Actualizar las pruebas unitarias/contractuales y el E2E de orquestación para cubrir entrada invitada, intento bloqueado, error, acierto, teclado y viewport de 360 px, conservando separada la cobertura de omisión de retos opcionales.
- No migrar sesiones guardadas: un plan previo cuyo índice 0 use otra plantilla conserva su payload y comportamiento; no se añaden estrellas, recompensas, persistencia por ejercicio, infraestructura ni llamadas remotas.

## Capabilities

### New Capabilities

<!-- No se crea una capacidad nueva: el comportamiento pertenece a capacidades existentes. -->

### Modified Capabilities

- `adventure-continuous-orchestration`: la primera actividad nueva de calentamiento requiere resolver la multiplicación antes de avanzar, sin cambiar el flujo de planes previos ni la omisión de retos opcionales.
- `question-round-engine`: la plantilla de producto de la primera actividad presenta opciones deterministas, reintentos sin penalidad y avance condicionado por una respuesta correcta.
- `internationalization-contract`: incorpora las claves y equivalentes naturales de consigna, reintento, confirmación y acciones de esta actividad en los tres locales autorizados.
- `qa-accessibility-experience-regressions`: añade la aceptación local del recorrido bloqueado/error/acierto, teclado y responsive para la primera actividad, con evidencia reproducible y red externa bloqueada.

## Impact

- Afecta la representación y el manejador de la tarjeta de Aventura, la selección/renderizado de la actividad inicial y el contrato de textos localizados.
- Afecta las pruebas de orquestación y navegador, incluyendo soporte para `MULTIPLO_STAGING_URL` sin exigir staging antes del merge de PR1.
- No cambia APIs, Worker/D1, Pages, DNS, proxy, base path, workflows, sesiones guardadas, retos opcionales ni capacidades de otras plantillas/fases.
- La verificación pre-PR1 será local con Chromium/Puppeteer, datos sintéticos y red externa bloqueada; la evidencia staging queda pendiente del workflow `e2e-staging` posterior al merge, sin despliegue manual.
