# Tasks

## 1. Modelo y generación determinista

- [x] 1.1 Definir el modelo local de actividad opcional, los tres tipos, objetivos, dificultad, hueco, explicación y semilla sin acoplarlo al estado de ronda; verificar con pruebas de forma que cada tipo exponga los campos requeridos por `optional-sums-patterns-practice`.
- [x] 1.2 Implementar la generación de sumas repetidas con exactamente un sumando faltante y solución única; verificar `4+4+__=12`, plantillas insuficientes y rechazo de múltiples huecos en pruebas unitarias.
- [x] 1.3 Implementar la generación de conteos por intervalos con pasos 1–10, dos términos conocidos y hueco interno/final; verificar pasos 1 y 10, límites 1–100 y descarte de datos insuficientes.
- [x] 1.4 Implementar la generación de patrones aritméticos con paso positivo y dos intervalos iguales; verificar `5,10,15,__`, huecos internos/finales, unicidad y descarte de paso cero/negativo.
- [x] 1.5 Implementar alternativas y regeneración determinista con fuente de aleatoriedad inyectable; verificar múltiples semillas, tres opciones distintas, exactamente una correcta y ningún término fuera de 1–100.

## 2. Estado local y aislamiento

- [x] 2.1 Añadir almacenamiento de mejor esfuerzo para el primer intento de práctica bajo una clave versionada separada; verificar lectura corrupta, `SecurityError`, cuota agotada y ausencia de cambios en `multiplo_progression_v1`.
- [x] 2.2 Implementar evaluación, reintento, salida y explicación sin estrellas, dominio, desbloqueos, preguntas evaluables ni sincronización; verificar que el primer intento incorrecto permanece separado aunque luego se acierte.
- [x] 2.3 Integrar la entrada opcional de Mundo 1 y el retorno a una vista existente sin crear una quinta vista ni iniciar una ronda; verificar navegación y estado de ronda con pruebas de integración.

## 3. Interfaz y recursos existentes

- [x] 3.1 Incorporar el estado visual de minijuego con consigna, dificultad, hueco, tres alternativas, objetivo, explicación y acciones de reintentar/volver; verificar texto visible y semántica accesible en HTML local.
- [x] 3.2 Reutilizar la guía Fola, texto de respaldo, estrella y assets locales sin añadir audio ni servicios; verificar que fallo de reproducción, silencio o almacenamiento no bloquea controles ni navegación.
- [x] 3.3 Ajustar estilos para toque, clic, teclado, foco visible y viewports móvil/tablet/escritorio; verificar ausencia de overflow horizontal y controles operables mediante pruebas de navegador Chromium.

## 4. Documentación y trazabilidad

- [x] 4.1 Actualizar `docs/MVP.md` y `docs/PRODUCT_VISION.md` únicamente para describir los tres minijuegos opcionales autorizados y su aislamiento; verificar que no se anticipan #14–#19 ni se alteran límites clásicos.
- [x] 4.2 Actualizar `docs/TRACEABILITY.md` y los índices o referencias locales necesarias con los escenarios de #13 y sus pruebas; verificar que cada requisito de la spec tiene al menos una prueba o escenario trazable.
- [x] 4.3 Validar que no haya cambios de infraestructura, Pages, DNS, proxy, workflows, API remota, assets nuevos ni otros repositorios; verificarlo mediante revisión de diff acotada al Change y archivos autorizados.

## 5. Pruebas y cierre local

- [x] 5.1 Integrar pruebas unitarias de catálogo, límites, semillas, huecos, unicidad, evidencia aislada y regresión de ronda clásica en los scripts de test existentes; verificar con `npm test` y el subconjunto unitario correspondiente.
- [x] 5.2 Añadir pruebas de navegador local para los tres tipos, error/reintento/salida, fallback de audio/storage y responsive; ejecutarlas con el Chromium configurado mediante `npm run test:e2e` y registrar conteos y fallos reales.
- [x] 5.3 Ejecutar la preparación y validación de entrega local según la guía (`npm ci` si corresponde, `npm run prepare:fola`, `npm run build:pages`, `npm test`, `npm run test:e2e`), comprobar SHA-256 y manifiesto Fola sin inventar audios, y registrar comandos/códigos de salida.
- [x] 5.4 Ejecutar `openspec validate --change "req-13-m06-implementar-minijuegos-de-sumas-patr"` y una revisión final de proposal/design/specs/tasks, verificando que el resultado queda listo para Apply sin declarar implementación, despliegue o PASS no ejecutado.

## Evidencia Apply registrada

- `npm run prepare:fola` → código 0; 490 clips, 25 catálogos, digest de paquete `202f108b81331e54b53c46bc983b87b65719dc8d1cac3079a12327a2d2d86929`.
- `npm run build:pages` → código 0; artefacto allowlisted en `dist/pages`.
- `npm test` → código 0; 140 pruebas pasan, 33 heredadas en skip, 0 fallos.
- `npm run test:e2e` → código 0; 24 pruebas pasan, 0 fallos.
- `node --test tests/optional-practice.test.js` → código 0; 7/7 pasan.
- `node --test --test-concurrency=1 tests/request-13-optional-practice-e2e.test.js` → código 0; 1/1 pasa.
- `openspec validate "req-13-m06-implementar-minijuegos-de-sumas-patr" --type change --strict` → código 0; Change válido. La versión instalada no acepta `--change` y usa el nombre posicional.
- `assets/audio/fola/manifest.json` → SHA-256 `5b5aa92258487143575e219fa130fc1c31bf25ebd7866d10f95e640f58a5715c`.
