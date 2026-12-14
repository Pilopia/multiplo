# Proposal

## Why

La aventura ya puede resolver el producto con `multiplicacion-template-1`, pero todavía no ofrece las dos representaciones complementarias autorizadas para multiplicación: encontrar la operación que alcanza un objetivo y relacionar grupos con una expresión. B07 completa ese tramo dependiente de #136 manteniendo una solución matemática inequívoca, la orientación `a×b = a grupos de b` y una entrada jugable desde la aventura normal.

## What Changes

- Incorporar `multiplicacion-template-2` para presentar un objetivo declarado y varias operaciones candidatas, validando que exactamente una produce ese objetivo.
- Incorporar `multiplicacion-template-3` para relacionar un arreglo de grupos con la expresión dirigida que lo representa, sin pedir resolver el producto.
- Generar opciones sin duplicados ni dos respuestas válidas, incluyendo equivalencias conmutadas cuando producirían el mismo objetivo.
- Distinguir los grados de exploración visual, resolución con apoyo y resolución autónoma mediante guía, apoyos y complejidad de representación, sin cambiar el objetivo matemático ni introducir velocidad, castigo o dependencia de color/sonido.
- Integrar ambas plantillas en la ruta obligatoria de Aventura mediante el adaptador entregado por #136; un error conserva la actividad y no habilita avance, mientras el acierto permite un único avance.
- Mantener factores y tablas 1–10, la semántica dirigida, datos locales deterministas, invitado y sesiones históricas sin reclasificación.
- Añadir cobertura contractual negativa que demuestre el fallo antes del cambio y cobertura positiva de ambas plantillas, además de E2E local desde `Jugar`/`Continuar` con interacción visible, Chromium/Puppeteer, red externa bloqueada y soporte de `MULTIPLO_STAGING_URL` para la ejecución posterior a PR1.
- No modificar APIs, Worker/D1, Pages, DNS, proxy, workflows, despliegues, identidad, métricas ni las plantillas de producto o memoria ya entregadas.

## Capabilities

### New Capabilities

<!-- No se crea una capacidad nueva; B07 amplía capacidades de catálogo y aventura existentes. -->

### Modified Capabilities

- `accessible-activity-catalog`: declara las dos nuevas plantillas de multiplicación, sus grados, representaciones, ayudas, validadores y alternativa accesible.
- `deterministic-activity-generation`: genera de forma reproducible objetivos, arreglos, opciones y grados B07, rechazando instancias ambiguas o con más de una solución.
- `question-round-engine`: conserva la orientación matemática y la garantía de solución única para encontrar una operación y relacionar grupos con expresión, sin convertir B07 en resolución de producto.
- `adventure-continuous-orchestration`: presenta B07 como actividad obligatoria compatible en cualquier fase elegible, bloquea el avance ante error y conserva payload/feedback durante reintentos.
- `qa-accessibility-experience-regressions`: añade regresión negativa, prueba positiva y recorrido E2E visible de B07 con responsive, teclado/toque, fallback textual y límites pre-PR1/POST_PR1_E2E_PENDING.

## Impact

- Afecta el catálogo local de actividades de multiplicación, sus generadores/validadores deterministas y el adaptador de tarjetas obligatorias incorporado por #136.
- Afecta contratos y pruebas unitarias, de generación y de navegador; la evidencia deberá incluir comandos, SHA, resultados y captura o clip del recorrido ejecutado por el executor configurado.
- No requiere migración de datos ni contrato remoto. Los planes/sesiones históricas conservarán su plantilla y payload; las actividades nuevas se habilitarán solo en planes nuevos compatibles.
- La validación previa a PR1 será local y sintética. La comprobación real de staging queda pendiente para el SHA fusionado por `e2e-staging`, sin despliegue manual ni llamadas a servicios públicos.
