# Spec Delta

## MODIFIED Requirements

### Requirement: La experiencia usa idiomas y audio existentes sin producir recursos

Las nuevas consignas, ayudas, accesibilidad, controles, estados de error, acierto, pistas, abandono y cierre infantil de Aventura SHALL resolverse mediante el catálogo i18n existente en `es-419`, `pt-BR` y `en-US`. Cuando una transición use audio, SHALL referenciar el ID canónico y archivo aprobado existente; si falla la reproducción, SHALL conservar texto equivalente y continuidad. Este Change SHALL NOT sintetizar, transcribir, regenerar ni auditar nuevamente el lote aprobado de audio, ni traducir opciones adultas o el resto del portal.

#### Scenario: Falta un clip concreto
- **DADO** un evento con ID canónico cuyo archivo no descarga o no reproduce
- **CUANDO** ocurre la transición
- **ENTONCES** se registra únicamente URL, ID, locale y error específico, se muestra texto equivalente y el juego continúa

#### Scenario: El catálogo español cubre una nueva clave
- **DADO** una nueva consigna o ayuda del ciclo
- **CUANDO** se valida el catálogo editorial local
- **ENTONCES** existe texto y alternativa de accesibilidad en español, ninguna clave depende de una producción de audio nueva y la cobertura trilingüe queda fuera de este Change

#### Scenario: Cobertura trilingüe infantil de Aventura sin producción de audio
- **DADO** un recorrido infantil de Aventura en `es-419`, `pt-BR` o `en-US`
- **CUANDO** se muestran fases, consignas, controles, error, acierto, pistas, abandono y final
- **ENTONCES** todos los textos visibles y accesibles se resuelven en el locale activo desde el catálogo existente y el juego continúa funcional sin producir ni exigir audio nuevo

## ADDED Requirements

### Requirement: La UI infantil de Aventura preserva plan e intentos al cambiar de idioma
Cuando el niño o usuario cambia de idioma en medio de un ciclo de Aventura, la orquestación SHALL conservar el plan determinista (`cycleId`, actividades, semilla), la fase, el índice actual, la evidencia acumulada y los intentos/selecciones de la actividad en curso, actualizando de inmediato los textos visibles y accesibles al nuevo locale.

#### Scenario: Conserva plan e intentos al cambiar de idioma en Aventura
- **DADO** una actividad de Aventura en curso con al menos un intento o interacción registrada
- **CUANDO** se selecciona otro locale autorizado y se continúa resolviendo la actividad
- **ENTONCES** el identificador de ciclo, la posición en el plan, el progreso y los intentos permanecen iguales y los textos de la actividad, ayudas y controles reflejan el nuevo idioma sin reiniciar el ciclo
