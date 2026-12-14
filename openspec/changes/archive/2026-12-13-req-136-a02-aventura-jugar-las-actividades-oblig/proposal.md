# Proposal

## Why

El componente entregado por #135 ya permite resolver de forma segura la primera actividad de multiplicación, pero las actividades obligatorias de producto que aparecen en Entrenamiento o Cierre todavía pueden tratarse como actividades informativas o avanzar sin resolver. Eso rompe la continuidad de la aventura cuando el plan coloca la misma mecánica fuera del índice 0 y deja sin una regla uniforme de reintento y feedback.

## What Changes

- Extender la mecánica de #135 a toda actividad obligatoria cuyo payload identifique la plantilla de producto habilitada, independientemente de que pertenezca a Calentamiento, Entrenamiento o Cierre.
- Reutilizar el payload determinista de cada actividad para fijar factores, producto y opciones durante todos los intentos; no regenerar el ejercicio después de un error.
- Mantener la actividad en pantalla tras un fallo, permitir reintentos sin penalidad y habilitar el avance únicamente después del acierto.
- Reiniciar el feedback visible y anunciable al cambiar de actividad, evitando que un mensaje de error o acierto contamine la siguiente tarjeta.
- Mantener la protección en la superficie de interacción y en el manejador de transición para impedir avances prematuros o duplicados.
- Aplicar el adaptador únicamente a la mecánica de producto implementada; conservar el tratamiento vigente de actividades de otras familias y no acreditarles un acierto de multiplicación.
- Añadir una prueba negativa para un ítem no compatible y pruebas positivas de producto en Entrenamiento y Cierre, incluyendo error, reintento, acierto, avance y limpieza de feedback mediante interacción visible de navegador cuando corresponda.
- Mantener la ruta normal de Jugar/Continuar, los planes históricos, la localización existente, los retos opcionales, la persistencia, la API, la infraestructura y la publicación sin cambios.

## Capabilities

### New Capabilities

<!-- No se crea una capacidad nueva: A02 amplía capacidades existentes. -->

### Modified Capabilities

- `adventure-continuous-orchestration`: las actividades obligatorias de producto en cualquier fase jugable requieren resolver correctamente antes de avanzar y limpian el feedback al cambiar de actividad; las actividades históricas y de otras familias conservan su tratamiento.
- `question-round-engine`: el adaptador de la plantilla de producto consume payloads de actividades obligatorias fuera del primer índice, conserva el ejercicio durante reintentos y no interpreta ítems no soportados como multiplicación ni como acierto.
- `qa-accessibility-experience-regressions`: incorpora cobertura positiva de producto en Entrenamiento/Cierre y cobertura negativa de una familia no soportada, con interacción real, red externa bloqueada y evidencia local.

## Impact

- Afecta la selección/renderización y el manejador de transición de la tarjeta de Aventura, reutilizando el payload y el estado de respuesta implementados por #135.
- Afecta los adaptadores y pruebas del motor de actividades para distinguir la plantilla de producto habilitada de otras familias sin reclasificar sus ítems.
- Afecta las pruebas unitarias/contractuales y E2E locales; el E2E podrá aceptar `MULTIPLO_STAGING_URL` para la fase posterior al merge, sin exigir staging antes de PR1.
- No cambia APIs, Worker/D1, Pages, DNS, proxy, base path, workflows, sesiones guardadas, catálogo de otras familias, retos opcionales ni tratamiento de datos.
