# Design

## Context

La línea base ya contiene actividades de series/patrones, payloads deterministas y una tarjeta de Aventura con controles accesibles. B05 debe añadir una interacción de Patrones sin duplicar el generador de series de #137, sin convertir la práctica contextual en evaluación y sin cambiar infraestructura ni recursos remotos.

## Goals / Non-Goals

**Goals:**

- Modelar explícitamente las variantes `recognize-rule`, `continue-pattern` e `interior-gap` con un estado visible y una respuesta única.
- Aplicar una función de longitud por grado (4/5/6) y validar límites, paso constante, unicidad y semillas reproducibles.
- Reutilizar la tarjeta de Aventura, feedback textual, foco y controles de clic/toque/teclado.
- Probar desde la entrada normal con un negativo antes del positivo y evidencia observable del navegador.

**Non-Goals:**

- No modificar el generador de Series/conteo de #137, las pistas o alternativas por grado de #150, la ronda clásica ni la lógica de dominio.
- No añadir audio, backend, API, persistencia nueva, telemetría, cuentas, frameworks ni cambios de Pages, DNS, proxy o workflows.
- No usar llamadas directas a validadores, payloads inyectados o funciones internas como sustituto de la interacción E2E.

## Decisions

1. **Payload con variante y representación explícitas.** Cada instancia declarará variante, términos completos, posición del hueco cuando aplique, paso, solución y grado. La tarjeta derivará lo visible de esos datos, pero el resultado solo podrá nacer de la acción actual del niño. Se elige frente a inferir la variante por la forma de los términos, porque evita confundir hueco final con hueco interior.

2. **Longitud como único grado.** La selección de longitud será 4, 5 o 6 según el grado y no modificará el paso, pistas o alternativas. Se elige frente a reutilizar rangos de dificultad de Series, porque el issue elimina la variación ambigua y prohíbe tocar #137.

3. **Validadores separados por mecánica.** Reconocer comparará la regla elegida con el paso real y exigirá tres alternativas; continuar comparará el término final; completar comparará el término de `gapIndex` y conservará el hueco interior. Se rechazarán respuestas que coincidan solo por total o por un campo de respuesta del payload.

4. **Regeneración determinista.** La semilla y versión existentes alimentarán la selección; el validador rechazará o regenerará instancias fuera de rango, con paso no constante, huecos múltiples o soluciones ambiguas. La regeneración se mantendrá dentro del contrato local y no afectará a Series/conteo.

5. **E2E por controles visibles.** La prueba navegará desde `Jugar`/`Continuar`, localizará controles por nombre/rol visible, ejecutará un negativo y después un positivo y verificará feedback, foco, avance único y solicitudes externas bloqueadas. `MULTIPLO_STAGING_URL` solo será una base opcional para CI posterior al PR1.

## Risks / Trade-offs

- [Risk] Una tarjeta compartida puede mostrar la posición equivocada del hueco → Mitigación: conservar `variant` y `gapIndex` en el contrato y asertar ambos en unidad y E2E.
- [Risk] El cambio de grados puede contaminar Series/conteo → Mitigación: separar la resolución de longitud por familia y añadir una regresión con fixtures de #137.
- [Risk] Tres alternativas de regla pueden incluir reglas igualmente válidas → Mitigación: validar unicidad matemática antes de renderizar y regenerar semillas inválidas.
- [Risk] La evidencia visual no queda acreditada por tests unitarios → Mitigación: capturar o grabar el recorrido E2E local y registrar SHA, comandos, resultados y red bloqueada en Verify.

## Migration Plan

No hay migración de datos ni despliegue autorizado. Apply incorporará las variantes detrás del catálogo y payload existentes; Verify ejecutará pruebas locales pre-PR1. Tras integrar PR1, `e2e-staging` podrá repetir el recorrido contra el SHA desplegado por CI; un fallo impide avanzar a PR2 o Pages. El rollback consiste en revertir el commit del Change, sin transformar datos persistentes.
