# Spec Delta

## ADDED Requirements

### Requirement: Reproduce la narración de Aventura desde el manifiesto editorial local por evento e idioma

`StarGuideCoordinator` y el flujo de Aventura SHALL resolver y reproducir las locuciones desde el manifiesto editorial local empaquetado (`assets/audio/editorial/manifest.json` y/o `assets/audio/editorial/<locale>/manifest.json`) mediante un registro explícito que asocie cada evento con su disparador UI, `audio_id` canónico, `locale` efectivo (`es-419`, `pt-BR`, `en-US`) y ruta estática relativa (`assets/audio/editorial/<locale>/<audio_id>.mp3`). La cobertura SHALL incluir la entrada a las tres fases de Aventura (`warming`, `practice`, `closing`), las instrucciones de actividades y mecánicas, la retroalimentación (acierto, reintento, pistas y comprobación) y los mensajes de retos opcionales donde el manifiesto contenga un clip aprobado. No SHALL realizar solicitudes a Google Drive ni a servicios externos, ni SHALL usar la voz histórica WAV de Fola (`assets/audio/fola/`) para narrar eventos de Aventura.

#### Scenario: Comportamiento principal

- **DADO** un artefacto estático real con el manifiesto editorial y un listado documentado de disparadores de Aventura
- **CUANDO** se recorren los eventos de entrada a las tres fases, instrucciones, retroalimentación y retos en cada uno de los tres locales (`es-419`, `pt-BR`, `en-US`)
- **ENTONCES** los `audio_id`, `locale` y rutas estáticas coinciden exactamente con el manifiesto local, se reproduce la narración MP3 aprobada en una muestra por fase y locale, y no se realizan peticiones a Google Drive ni a la voz histórica WAV

#### Scenario: Opciones numéricas sin narración automática

- **DADO** una actividad de Aventura con opciones numéricas de respuesta
- **CUANDO** se renderizan o seleccionan las opciones numéricas
- **ENTONCES** ninguna opción numérica solicita ni reproduce audio de narración asociado

### Requirement: Cancela en cambio de idioma y mantiene respaldo textual sin sustitución ante MP3 ausente

Ante un cambio de idioma, cambio de evento o cambio de vista en Aventura, el coordinador SHALL cancelar inmediatamente cualquier narración MP3 en curso antes de iniciar el siguiente evento. Cuando falte un clip en el manifiesto o en el artefacto local, o cuando falle su carga o reproducción, el sistema SHALL mantener visible el texto equivalente en el idioma activo y permitir continuar la actividad sin sustituir el idioma por otro locale, sin reproducir la voz histórica WAV y sin reintentos automáticos agresivos.

#### Scenario: Regresión o límite de alcance

- **DADO** una narración de Aventura activa y un cambio de idioma o un MP3 ausente en el locale seleccionado
- **CUANDO** cambia el idioma o se dispara el siguiente evento
- **ENTONCES** cesa inmediatamente la reproducción anterior o se muestra únicamente el texto equivalente; no hay mezcla ni sustitución de idiomas ni reproducción de voz histórica
