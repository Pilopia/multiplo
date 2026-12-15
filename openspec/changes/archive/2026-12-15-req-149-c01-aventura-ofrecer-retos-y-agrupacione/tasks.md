# Tasks

## 1. Contrato y mapa de integración

- [x] 1.1 Confirmar en el worktree los contratos de #148 y #139, el plan determinista y los callers/writers de Aventura, agrupaciones, retos, catálogo infantil y área adulta; verificar el inventario en archivos y dejar trazabilidad en la revisión del Change.
- [x] 1.2 Definir fixtures sintéticos de un plan con agrupación obligatoria y reto opcional, incluyendo semilla, fases, transición de omisión y estado previo; verificar que la misma entrada produce el mismo plan y que no se altera ningún checkpoint anterior.

## 2. Orquestación y navegación infantil

- [x] 2.1 Conectar el tipo obligatorio/opcional del plan con la ruta normal de Aventura, reutilizando los motores existentes y conservando calentamiento, actividad central y cierre; verificar con pruebas unitarias que la agrupación no se puede saltar y que el reto sí expone omisión.
- [x] 2.2 Implementar la transición idempotente de omisión/abandono del reto sin writers de evidencia, estrellas, dominio, puntaje o desbloqueos; verificar con una prueba de aislamiento antes/después y con reanudación del mismo plan.
- [x] 2.3 Retirar únicamente la entrada infantil directa al catálogo sustituido y conservar el área adulta; verificar con una prueba negativa de navegación infantil y una prueba positiva de presencia/acceso adulto.

## 3. Pruebas de comportamiento y regresión

- [x] 3.1 Añadir la prueba unitaria/contractual negativa que reproduce el avance sin resolver una agrupación obligatoria y la prueba positiva que acepta la acción visible correcta una sola vez; verificar que el estado permanece estable ante error y no se duplica ante doble continuación.
- [x] 3.2 Añadir E2E Chromium desde Inicio contra el servidor local, con red externa bloqueada, que resuelva la agrupación, omita el reto y llegue al cierre mediante controles visibles; verificar fases, ausencia del enlace infantil al catálogo, preservación del área adulta y cero solicitudes a GitHub Pages o `https://api.pilopia.com`.
- [x] 3.3 Cubrir responsive y controles de toque/clic/teclado, fallback de audio y almacenamiento, y abandono/reanudación; verificar al menos 360 px, un viewport adicional y evidencia de texto/controles operables sin depender de audio.

## 4. Integración de validación y evidencia pre-PR

- [x] 4.1 Añadir el comando/suite del Change a la cobertura declarada de unitarias, contrato y E2E, y preparar soporte para `MULTIPLO_STAGING_URL`/`e2e-staging` sin ejecutar `192.168.0.194:8101` antes de PR1; verificar que el modo local no requiere secretos ni red externa.
- [x] 4.2 Ejecutar `npm run test:unit`, la suite unitaria/contractual del Change y `npm run test:e2e` con Chromium local y red bloqueada; verificar códigos de salida, semillas, trazas y que las regresiones existentes permanecen verdes.
- [x] 4.3 Guardar capturas o clip local de Inicio, agrupación obligatoria, reto omitido y cierre, junto con comandos, SHA del candidato cuando exista, resultados y límites de validación; verificar que la evidencia no declara PR, despliegue ni Verify post-PR1.

Apply evidence (candidate SHA not established during Apply):
- `npm run test:req149:c01:unit`: PASS, 3/3, exit 0; deterministic optional selection, capacity bounds, mandatory grouping isolation, and skip transition.
- `npm run test:req149:c01:e2e`: PASS, 1/1 Chromium local, exit 0; visible Inicio flow, fixed browser seed `req149-visible-seed-1`, 360px/touch, help/skip, closing activity controls, external requests blocked, no staging/public API.
- `npm run test:unit`: PASS, 255/255, exit 0.
- `npm run test:e2e`: PASS, 71/71, exit 0; Chromium local, external requests blocked; restored regression evidence for Request #146 and retained legacy Request #13 compatibility.
- Captures: `artifacts/req149-grouping.png`, `artifacts/req149-challenge.png`, `artifacts/req149-after-skip.png`, `artifacts/req149-closing.png`.
- `[PUBLISHED_EVIDENCE source="none"; sha=unknown]`

Correction rerun in the active worktree:
- Native `openspec validate --type change "req-149-c01-aventura-ofrecer-retos-y-agrupacione" --json`: PASS; MODIFIED deltas include scenarios and validate successfully.
- `npm run test:req149:c01:unit`: PASS, 3/3, exit 0; `npm run test:req149:c01:e2e`: PASS, 1/1, exit 0; `npm run test:req141:e2e`: PASS, 1/1, exit 0 with all three distinct B05 variants.
- `npm run test:unit`: PASS, 255/255, exit 0; `npm run test:e2e`: PASS, 71/71, exit 0; Chromium local with external requests blocked.
- Candidate SHA was not established during Apply; these are active-worktree results and do not claim PR, deployment, Verify, or independent review.

Final correction evidence in the active worktree:
- `openspec validate --type change "req-149-c01-aventura-ofrecer-retos-y-agrupacione" --json`: PASS; the MODIFIED catalog delta preserves inherited scenarios and adds the Aventura-only child contract.
- `npm run test:req149:c01:unit`: PASS, 5/5, exit 0; includes practice/closing adjacency, exhausted candidate pool, and visual-grade regressions.
- `npm run test:req148:a04:e2e`: PASS, 4/4, exit 0; fixture explicitly distinguishes `optional-challenge` from `required` activities and verifies the visible skip contract.
- `npm run test:req149:c01:e2e`: PASS, 1/1, exit 0; visible help/skip flow remains operable with the corrected template selection.
- `npm run test:unit`: PASS, 255/255, exit 0.
- `npm run test:e2e`: PASS, 71/71, exit 0; Chromium local with external requests blocked.
- `openspec validate --type change "req-149-c01-aventura-ofrecer-retos-y-agrupacione" --json`: PASS, exit 0.
- Candidate SHA remains unset during Apply; evidence is limited to this active worktree and does not claim PR, deployment, Verify, or independent review.
