# Spec Delta

## ADDED Requirements

### Requirement: Aventura infantil cubre todos sus estados en es-419, pt-BR y en-US
El catálogo e inventario i18n existentes (`es-419`, `pt-BR` y `en-US`) SHALL cubrir todas las cadenas visibles y accesibles de los estados infantiles de Aventura: bienvenida/regreso, fases (`warming`, `practice`, `closing`), consignas, controles y ejemplos reales de las seis familias de actividades (`multiplicacion` incluyendo representaciones B07/B10, `agrupaciones`, `sumas-repetidas`, `series-conteo`, `patrones`, `memoria-asociacion`), retos opcionales, salida segura, retroalimentación (pendiente, error/reintento, acierto), pistas y ayudas voluntarias (C02, B10 y ayuda de reto), abandono/interrupción y pantalla final infantil. Todas las claves y parámetros SHALL cumplir la gramática del contrato i18n sin exponer claves internas, sin mencionar tabla 11 y sin incluir opciones adultas, audio nuevo ni el resto del portal.

#### Scenario: Recorrido infantil de Aventura en los tres locales
- **DADO** un recorrido de Aventura en cada uno de los tres locales (`es-419`, `pt-BR` y `en-US`)
- **CUANDO** se juega una actividad, se observa una ayuda y se realiza un reintento hasta avanzar o cerrar
- **ENTONCES** los textos visibles y accesibles (`aria-label`, `role="status"`, botones, fases, consignas y retroalimentación) usan el locale elegido, no solo el atributo `lang`

#### Scenario: Todas las familias usan ejemplos reales localizados
- **DADO** las seis familias de actividades de Aventura en `es-419`, `pt-BR` y `en-US`
- **CUANDO** se validan el catálogo y el inventario i18n
- **ENTONCES** cada familia dispone de consignas, controles, etiquetas accesibles y mensajes de error/acierto en los tres locales con sus parámetros declarados y sin valores fijos en español

### Requirement: El cambio de idioma actualiza la UI infantil sin reiniciar la partida
Al cambiar el idioma manualmente durante una actividad o vista infantil de Aventura (`inicio`, `aventura`, `fin`), la interfaz SHALL re-renderizar inmediatamente los textos visibles y accesibles en el nuevo locale y SHALL conservar intactos el identificador de ciclo (`cycleId`), el progreso, la posición (`activityIndex` y `phase`), las estrellas, la evidencia y los intentos acumulados de la actividad en curso.

#### Scenario: Cambio de idioma con actividad empezada
- **DADO** una actividad de Aventura empezada con progreso, posición e intentos registrados
- **CUANDO** cambia de idioma mediante el selector y continúa jugando
- **ENTONCES** se conservan el ID de ciclo, el progreso, la posición y los intentos, y la UI visible y accesible se actualiza al nuevo idioma sin reiniciar la partida
