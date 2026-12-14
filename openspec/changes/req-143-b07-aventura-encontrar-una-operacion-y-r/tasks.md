# Tasks

## 1. Contrato y generación determinista

- [x] 1.1 Inspeccionar el payload y adaptador entregados por #136 y documentar la forma de `multiplicacion-template-2` y `multiplicacion-template-3`; verificar con una prueba de contrato que planes históricos y payloads incompletos no se reclasifican.
- [x] 1.2 Añadir al catálogo local ambas plantillas con objetivos, grados, guía, feedback, pistas y alternativa accesible; verificar la presencia de los metadatos exigidos y de las claves españolas existentes.
- [x] 1.3 Implementar la generación determinista de objetivos, representaciones y opciones B07 para factores 1–10; verificar que semilla, versión y configuración iguales producen payload y orden iguales.
- [x] 1.4 Implementar la validación de solución única por producto, grupos y orientación; verificar negativamente una instancia con dos soluciones y una conmutada válida, y positivamente una instancia válida regenerada de forma determinista.
- [x] 1.5 Diferenciar los tres grados solo mediante guía y complejidad declaradas; verificar que cada grado conserva el mismo objetivo matemático y no incorpora tiempo, velocidad, castigo ni tabla fuera de 1–10.

## 2. Mecánicas y tarjeta de Aventura

- [x] 2.1 Integrar `multiplicacion-template-2` como selección de una operación para un objetivo declarado; verificar que solo la operación válida se acepta y que no se solicita resolver el producto.
- [x] 2.2 Integrar `multiplicacion-template-3` como relación entre grupos y expresión dirigida; verificar positivamente que 3 grupos de 2 aceptan `3×2` cuando esa es la orientación y negativamente que una orientación incompatible se rechaza.
- [x] 2.3 Reutilizar el estado de #136 para error, reintento, acierto y avance único; verificar que el error conserva payload/índice, `Continuar` permanece bloqueado y el feedback se limpia al cambiar de actividad.
- [x] 2.4 Añadir controles equivalentes de clic, toque y teclado con nombres y foco visibles; verificar viewport de 360 px, ausencia de overflow horizontal, texto equivalente y continuidad cuando falla o está silenciado el audio.
- [x] 2.5 Confirmar que B07 no modifica la ronda clásica, dominio, estrellas, persistencia, API ni sesiones históricas; verificar regresiones enfocadas de esas superficies.

## 3. Pruebas de navegador y accesibilidad

- [x] 3.1 Añadir prueba contractual negativa que falle antes del cambio para operación incompatible y expresión incompatible, y prueba positiva para ambas plantillas; verificar el resultado con el comando unitario enfocado.
- [x] 3.2 Añadir E2E desde `Jugar` o `Continuar` con Chromium/Puppeteer local, acciones visibles del niño, error antes del acierto, avance único y captura o clip del recorrido; verificar que no se invocan handlers o validadores internos.
- [x] 3.3 Hacer que la E2E acepte `MULTIPLO_STAGING_URL` para CI posterior a PR1, use servidor local por defecto y bloquee solicitudes externas; verificar que antes de PR1 no contacta GitHub Pages, `https://api.pilopia.com` ni staging LAN.
- [x] 3.4 Ejecutar las pruebas unitarias, contractuales y E2E locales proporcionales con los comandos declarados; verificar resultados reproducibles, viewport y ausencia de red externa.

## 4. Evidencia y entrega

- [x] 4.1 Actualizar `docs/TRACEABILITY.md` con Request #143, H-PED-03, dependencia #136, escenarios B07, pruebas y límites de staging; verificar que la matriz enlaza cada requisito con evidencia prevista.
- [x] 4.2 Registrar SHA candidato, comandos, resultados, red bloqueada, capturas/clip y cualquier limitación; verificar que la evidencia distingue `POST_PR1_E2E_PENDING` de pruebas locales ejecutadas.
- [x] 4.3 Ejecutar `openspec validate --change "req-143-b07-aventura-encontrar-una-operacion-y-r"` y `git diff --check`; verificar que todos los artefactos y escenarios pasan la validación sin modificar specs canónicas durante Apply.
