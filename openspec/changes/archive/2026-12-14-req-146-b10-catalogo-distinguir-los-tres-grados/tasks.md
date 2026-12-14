# Tasks

## 1. Censo y contrato de generación

- [x] 1.1 Inventariar los escritores y consumidores de grado, representación, ayudas, distractores y segundo factor en el catálogo, generadores B07, agrupaciones, sumas repetidas y Aventura; verificar que el inventario cubre las dependencias #139, #140, #143 y #144 y no añade rutas fuera de B10.
- [x] 1.2 Añadir la política versionada de rangos y estados visibles por familia/grado, conservar el objetivo dirigido y conectar los payloads nuevos; verificar con una prueba negativa que los tres grados todavía comparten dificultad/representación antes de la corrección y que falla con el contrato B10.

## 2. Generadores y validación

- [x] 2.1 Ajustar la generación determinista de Agrupaciones, Sumas repetidas y Multiplicación para usar segundo factor 1–3, 2–6 y 4–10 según grado, con regeneración cerrada para dominios incompatibles; verificar con semillas fijas que los rangos, tabla 1–10, objetivo y versión son reproducibles.
- [x] 2.2 Diferenciar representación completa visible, representación incompleta/pista voluntaria y ausencia de representación/pista inicial, incluyendo dos distractores simples donde corresponda; verificar que la solución es única y que la ayuda no muta el objetivo.
- [x] 2.3 Retirar el camino sustituido que aplicaba una única dificultad efectiva a esas tres familias y conservar compatibilidad de lectura para planes históricos; verificar que una sesión previa mantiene su payload y que las actividades nuevas usan la versión B10.
- [x] 2.4 Crear la prueba positiva unitaria de B10 para las tres familias, incluyendo error, reintento, pista voluntaria y resultado no autónomo; ejecutar `node --test tests/request-146-b10.test.js` y registrar salida.

## 3. Integración de navegador y regresión

- [x] 3.1 Añadir el E2E Chromium de B10 desde `Jugar`/`Continuar`, con la red externa bloqueada, que observe cada grado en la UI, compruebe representación/ayuda/distractores, provoque un error y confirme que no acredita por sí solo; verificar `node --test --test-concurrency=1 tests/request-146-b10-e2e.test.js`.
- [x] 3.2 Verificar accesibilidad y responsive del recorrido B10 con controles de toque/teclado, texto visible y viewport de 360 px, sin llamadas a funciones como sustituto de las acciones del niño; conservar capturas o clip local del recorrido como evidencia.
- [x] 3.3 Ejecutar la regresión proporcional `npm run test:unit`, `npm run test:e2e` y los comandos específicos B10 con red externa bloqueada; comprobar que pasan las pruebas relacionadas de #139, #140, #143 y #144 y registrar SHA, comandos y resultados. Evidencia Apply 2026-12-14 (HEAD observado `ab1a6d9c17843fbdd0d3dfc6fd936330e3b3cb57`; el worktree mantiene cambios B10 sin commit): `npm run test:unit` PASS (251/251, exit 0); `npm run test:e2e` PASS (66/66, exit 0), incluyendo #139/#140/#142/#143; `npm run test:req146:unit` PASS (13/13, exit 0); `npm run test:req146:e2e` PASS (2/2, exit 0), incluyendo la expresión matemática visible en Sumas repetidas autónomas y la guía neutral en Multiplicación plantilla 3; `npm run test:req139:e2e` PASS (1/1, exit 0); `npm run test:req140:e2e` PASS (1/1, exit 0); `npm run test:req143:e2e` PASS (1/1, exit 0); `node --test tests/request-144-b08.test.js` PASS (4/4, exit 0); `node --test --test-concurrency=1 tests/request-144-b08-e2e.test.js` PASS (1/1, exit 0); `openspec validate --changes --strict` PASS (1/1). Las suites Chromium bloquean red externa localmente; no se ejecutó staging ni despliegue. `POST_PR1_E2E_PENDING` permanece vigente.

## 4. Cierre de evidencia pre-PR

- [x] 4.1 Ejecutar `openspec validate --changes --strict` (forma soportada por el CLI instalado; el selector singular `--change` no existe) y comprobar que proposal, ambos delta specs, design y tasks son coherentes, que cada requisito tiene escenarios y que no se modificaron specs canónicas.
- [x] 4.2 Preparar el registro reproducible de evidencia del worktree: SHA candidato, comandos, resultados, prueba negativa/positiva, captura o clip E2E y revisión independiente de la correspondencia entre Request #146, H-PED-03, specs y código; dejar explícito `POST_PR1_E2E_PENDING` sin ejecutar staging ni despliegue. Evidencia observada en worktree HEAD `a2972e197b468b33b1d878cfb9ca18dce0dabce0`; el SHA candidato inmutable definitivo se establece después de Apply.
