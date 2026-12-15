# Spec Delta

## ADDED Requirements

### Requirement: La QA demuestra integración, omisión y límite de navegación desde Inicio

La QA del Change SHALL ejecutar desde la entrada infantil normal, con Chromium contra el servidor local del worktree, datos sintéticos y red externa bloqueada, un plan con agrupación obligatoria y reto opcional. SHALL incluir una prueba negativa que reproduzca el avance inválido previo y una prueba positiva posterior que observe la resolución de la agrupación, la omisión del reto y la ausencia de acceso infantil directo al catálogo, además de verificar que el área adulta prevista permanece accesible.

#### Scenario: La prueba negativa conserva la agrupación obligatoria

- **DADO** un plan sintético con agrupación obligatoria y reto opcional
- **CUANDO** el executor navega desde Inicio, deja la agrupación sin resolver o la responde incorrectamente e intenta continuar
- **ENTONCES** observa que fase, índice y evidencia permanecen sin cambios, no se registra éxito ficticio y la prueba falla contra el comportamiento anterior que permitía saltar la actividad

#### Scenario: La prueba positiva recorre el contrato completo

- **DADO** el mismo plan con controles visibles y respuestas sintéticas válidas
- **CUANDO** el niño resuelve la agrupación, omite el reto y continúa hasta el cierre
- **ENTONCES** el navegador observa el avance único, la omisión sin penalidad, la continuidad del plan y la ausencia de un enlace infantil al catálogo, y conserva el acceso adulto previsto

### Requirement: La evidencia E2E es reproducible y no usa atajos internos

La ejecución SHALL realizar respuestas, errores, aciertos, omisión, navegación y comprobaciones de ausencia mediante controles visibles del navegador, sin llamadas directas a funciones internas. SHALL registrar comando, resultado, SHA del candidato cuando exista, semillas, solicitudes externas bloqueadas y capturas o clip del recorrido; el soporte de staging SHALL aceptar `MULTIPLO_STAGING_URL` para CI sin ejecutar staging pre-PR1.

#### Scenario: La captura prueba el recorrido real

- **DADO** un servidor local del worktree con red externa bloqueada
- **CUANDO** el executor realiza el recorrido infantil desde Inicio
- **ENTONCES** guarda evidencia observable de Inicio, agrupación, reto omitido y cierre, y confirma que no hubo solicitudes a GitHub Pages ni a `https://api.pilopia.com`
