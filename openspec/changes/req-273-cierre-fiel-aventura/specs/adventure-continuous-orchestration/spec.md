## ADDED Requirements

### Requirement: Cierre fiel de la sesión de Aventura

Al completar una sesión desde **Nueva aventura** (`fromAdventure: true`), el sistema SHALL derivar el resumen de la vista de cierre exclusivamente de la evidencia real de esa sesión de Aventura, sin mostrar el resumen clásico, sin inventar ceros ni medir dominio, excluyendo retos opcionales omitidos de los fallos y conservando intacto el resumen de la ronda clásica en `es-419`, `pt-BR` y `en-US`.

#### Scenario: Cierre después de acertar al primer intento
- **GIVEN** un invitado que empieza por **Nueva aventura**
- **WHEN** completa los retos requeridos correctamente al primer intento
- **THEN** la vista de cierre reconoce el recorrido real de Aventura sin mostrar «Completaste la ronda de cuatro preguntas», «0 de 4 estrellas» ni «Rondas válidas: 0 de 1»
- **AND** si muestra aciertos al primer intento, refleja los intentos reales de la sesión (o los omite si no hay datos fiables)

#### Scenario: Una respuesta corregida no se pierde ni se convierte en primer intento
- **GIVEN** un invitado en **Nueva aventura** que falla un reto y lo corrige, y opcionalmente omite un reto opcional
- **WHEN** termina la sesión de Aventura
- **THEN** el reto corregido cuenta como completado sin convertirse en acierto al primer intento
- **AND** un reto opcional omitido no cuenta como fallo

#### Scenario: Plan válido sin evidencia muestra cierre neutro sin cifras
- **GIVEN** un cierre de Aventura con plan válido pero sin evidencia registrada ni estados confirmados de finalización
- **WHEN** se renderiza la vista de cierre (`fromAdventure: true`)
- **THEN** muestra un cierre neutro positivo y omite las cifras numéricas sin imprimir `0`

#### Scenario: Ronda clásica y soporte trilingüe conservados
- **GIVEN** una sesión jugada en modo clásico (`!fromAdventure`) —incluso tras haber cerrado Aventura en la misma página— y sesiones de Aventura en `es-419`, `pt-BR` o `en-US`
- **WHEN** finaliza cada recorrido
- **THEN** la ronda clásica restaura y conserva exactamente su propio resumen (`currentRound.questionRound.summary`) y controles
- **AND** el cierre de Aventura muestra sus mensajes localizados en `es-419`, `pt-BR` y `en-US`
