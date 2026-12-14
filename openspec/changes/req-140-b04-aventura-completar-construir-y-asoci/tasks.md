# Tasks

## 1. Modelo y validación de sumas repetidas

- [x] 1.1 Identificar el generador, payload y tarjeta actuales de sumas repetidas y documentar los puntos de entrada de completar, construir y asociar; verificar que el inventario no modifica código ni infraestructura.
- [x] 1.2 Implementar el estado explícito de variante y la generación determinista de objetivos válidos dentro de factores 1–10; verificar con pruebas de contrato que cada instancia conserva grupos, términos, total y producto.
- [x] 1.3 Implementar el validador de completar basado en la elección visible del niño y agregar una prueba negativa que demuestre que `3` no completa `4 + □ + 4` para tres grupos de cuatro; ejecutar la prueba antes y después del cambio y registrar el resultado pre-PR1.
- [x] 1.4 Implementar el validador de construir para exigir tres términos `4 + 4 + 4`, igualdad de grupos y total coherente; verificar positivos y negativos, incluido un total correcto con representación incorrecta.
- [x] 1.5 Implementar el validador de asociar para comprobar la elección visible de `12` frente a `4 + 4 + 4`; verificar que una alternativa como `8` se rechaza y que el payload por sí solo no produce acierto.

## 2. Integración de la tarjeta de Aventura

- [x] 2.1 Integrar las tres variantes en la entrada normal de Aventura reutilizando presentación, feedback, navegación y aislamiento de la práctica; verificar que omitir o completar retorna al mismo ciclo sin dominio, estrellas ni desbloqueos.
- [x] 2.2 Conectar controles de clic/toque y teclado para elegir, construir y comprobar sin arrastre; verificar foco visible, texto equivalente y que catálogo y manipulación no se confunden.
- [x] 2.3 Mantener fallback de texto, memoria temporal y recursos SVG existentes cuando audio o almacenamiento local fallen; verificar la continuidad del invitado sin solicitudes externas.

## 3. Pruebas de regresión y E2E

- [x] 3.1 Añadir pruebas unitarias/contractuales positivas y negativas para las tres variantes, semillas reproducibles, rangos 1–10 y payloads manipulados; verificar que pasan junto con la regresión de la ronda clásica.
- [x] 3.2 Añadir el E2E de navegador al conjunto declarado con `MULTIPLO_STAGING_URL` opcional y servidor local como valor previo a PR1; verificar desde `Jugar` o `Continuar` únicamente mediante acciones observables del niño y con red externa bloqueada.
- [x] 3.3 Ejecutar las pruebas unitarias, contractuales y E2E locales requeridas, registrar SHA, comandos, resultados y ausencia de tráfico a Pages/API pública; conservar captura o clip del recorrido de las tres variantes como evidencia de Verify.
- [x] 3.4 Preparar la entrega del PR con trazabilidad a Request #140, Gherkin, matriz de requisitos, revisión independiente y estado `POST_PR1_E2E_PENDING`; verificar que no se despliega ni se cambia Pages, DNS, proxy o workflows.
