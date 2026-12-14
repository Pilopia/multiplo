# Proposal

## Why

El catálogo declara series ascendentes, descendentes y con hueco interior, pero el generador actual no diferencia de forma fiable esas plantillas ni conserva siempre la solución, la posición del hueco y el paso con signo. Esto permite instancias que no representan la mecánica solicitada y dificulta validar el comportamiento por semilla. El Request #137 autoriza corregir ese contrato en el catálogo, manteniendo intactos los patrones y el resto de actividades.

## What Changes

- Diferenciar las plantillas de serie ascendente, serie descendente y serie con hueco interior en `js/activity-catalog.js`.
- Generar términos completos con dirección coherente y un único hueco en la posición que corresponda a la plantilla; conservar la solución y el paso firmado en el payload.
- Ajustar el inicio de cada serie para que todos los valores generados permanezcan entre 1 y 100.
- Hacer materialmente distintos los tres grados: paso fijo 1–2 con guía, paso 2–5 con pista disponible y paso 3–10 sin pista inicial.
- Mantener sin cambios las plantillas de patrones y las invariantes de solución única, semilla determinista, rango numérico y separación de la práctica respecto de la ronda evaluable.
- Añadir una prueba negativa que evidencie la dirección, solución o posición incorrecta previa y una prueba positiva que cubra 100 semillas por grado para series descendentes, además de la regresión de ascendente y hueco interior.

## Capabilities

### New Capabilities

<!-- No se introduce una familia nueva; se corrige una capacidad existente del catálogo. -->

### Modified Capabilities

- `optional-sums-patterns-practice`: precisar la generación válida de series ascendentes, descendentes y con hueco interior, incluyendo paso firmado, posición del hueco, rango 1–100 y dificultad por grado.

## Impact

- Código afectado: `js/activity-catalog.js` y las pruebas unitarias del catálogo; si el recorrido normal expone directamente los metadatos modificados, se añadirá la cobertura de navegador local correspondiente.
- No se modifican APIs, persistencia, infraestructura, Pages, workflows, patrones, rondas clásicas ni recursos externos.
- No hay dependencias de implementación. La validación será local, determinista, con 100 semillas por grado, red externa bloqueada y sin llamadas a GitHub Pages o a `https://api.pilopia.com`.
- La entrega conservará trazabilidad al Request #137, comandos, resultados, SHA candidato y revisión independiente en la fase de Apply/Verify; este Change solo planifica ese trabajo.
