# Tasks

## 1. Inventario y contrato de estado

- [x] 1.1 Inventariar lectores, escritores, callers y listeners del motor de preguntas, pistas, feedback, progreso y navegación, y documentar en el cambio qué rutas se reutilizan, modifican o retiran; verificar con búsqueda local y revisión de los módulos afectados.
- [x] 1.2 Definir el estado efímero de apoyo por pregunta —intentos consecutivos, pistas, estrategia, refuerzo y retorno— sin cambiar el esquema de progreso local; verificar con pruebas de inicialización, reinicio y almacenamiento bloqueado.

## 2. Feedback matemático contextual

- [x] 2.1 Implementar la comparación del primer error para grupos, suma y conteo dirigida por `a×b`, incluyendo el caso `6×4` con respuesta `36`: en la vista inicial contrastar seis grupos de cuatro con seis grupos de seis sin escribir los totales `24` ni `36`, y omitir explicaciones causales; verificar escenarios del delta `contextual-feedback-strategy` con pruebas unitarias.
- [x] 2.2 Implementar la validación de representaciones y la alternativa conmutativa rotulada; omitir objetos para distractores no representables y conservar el objetivo matemático; verificar casos positivos, negativos y límites del catálogo.
- [x] 2.3 Integrar la acción opcional «Otra forma» después de dos errores consecutivos y limitar el refuerzo a un ejercicio equivalente distinto por episodio; verificar que no se repite indefinidamente la misma explicación.

## 3. Integración de ronda y navegación

- [x] 3.1 Mantener `firstAttemptCorrect` inmutable y separar respuestas posteriores, pistas y refuerzo del resumen evaluable; verificar que una respuesta corregida no cambia estrellas, dominio, factores ni desbloqueos.
- [x] 3.2 Conectar retorno a la pregunta original, reintento, ayuda y vuelta a Inicio conservando intentos/pistas y sin penalización; verificar navegación por teclado, toque y clic con E2E local.
- [x] 3.3 Mantener exactamente una demostración y cuatro preguntas evaluables, tres opciones por pregunta, reglas vigentes de tablas 1–10, repaso, estrellas 0–4 y ausencia de tabla 11; verificar regresión de la ronda completa.

## 4. Voz, texto y accesibilidad

- [x] 4.1 Añadir mensajes textuales breves de Fola y routing opcional a clips autorizados existentes, con cancelación y fallback no bloqueante; verificar voz disponible, silencio, clip ausente y fallo de reproducción sin red.
- [x] 4.2 Ajustar la presentación responsive y accesible de grupos, suma, conteo, arreglo, estados y acciones; verificar foco visible, nombres accesibles, reduced motion y ausencia de overflow en móvil, tablet y escritorio mediante navegador local.

## 5. Pruebas, QA y evidencia

- [x] 5.1 Añadir pruebas unitarias para catálogo de representaciones, distractor no representable, umbral de dos errores, aislamiento del refuerzo y primer intento; verificar que se incorporan a `npm test` o al script unitario correspondiente.
- [x] 5.2 Añadir pruebas de navegador local para primer error, «Otra forma», refuerzo, retorno, salida, fallback de audio/storage y regresión de scoring; verificar con el Chromium configurado y evidencia observable de resultados.
- [x] 5.3 Ejecutar y registrar, en Apply/Verify y solo localmente, `npm ci` si existe lockfile, `npm run prepare:fola`, `npm run build:pages`, `npm test` y `npm run test:e2e`; inspeccionar `test:metrics` antes de ejecutarlo solo si el cambio lo afecta, y reportar fallos reales sin sustituirlos.
- [x] 5.4 Ejecutar `openspec validate` y reconciliar la trazabilidad Request #15 → escenarios → pruebas → evidencia, sin modificar specs canónicas hasta el flujo de sync/archive; verificar que no hay cambios de infraestructura, repositorios externos ni despliegue remoto.
