# Design

## Context

El Change parte de los motores locales integrados por #72 y #73: los logros otorgan accesorios por ID estable y el compositor conoce slots, anclas y estados visuales. La línea base todavía no ofrece una superficie de selección persistente ni un flujo explícito de celebración para este incremento. El contrato transversal exige PWA autónoma, invitado, perfiles aislados, texto equivalente, tres locales y QA local con red externa bloqueada.

## Goals / Non-Goals

**Goals:**

- Añadir un punto de entrada opcional, compacto y accesible al vestuario sin convertirlo en menú obligatorio.
- Persistir solo la composición equipada por namespace de perfil, conservando desbloqueos y tolerando almacenamiento no disponible.
- Emitir una celebración idempotente desde el evento de logro, con Continuar independiente de la reproducción.
- Reutilizar el resolver i18n, el mute/cancelación y el reproductor de narración existentes.
- Hacer verificables los mapeos editoriales y faltantes del TSV sin importar binarios.

**Non-Goals:**

- Crear logros, reglas de dominio, moneda, tienda, compra, ranking, rachas o personajes nuevos.
- Crear MP3, TTS/STT, importar el lote de 1.923 archivos o validar transporte/integridad de audio; eso pertenece a #75–#78.
- Crear backend, sincronización, telemetría nueva, API, migraciones remotas o tratamiento de datos infantiles reales.
- Cambiar Pages, DNS, Cloudflare, workflows, base path, otros repositorios, mini me o desplegar.
- Reabrir #53, #55 completo, #60, #56, #61 ni el issue #11 disabled.

## Decisions

### 1. Control opcional junto al estado visual existente

La UI reutilizará el punto de entrada del estado de Fola y los cinco IDs del compositor. El control mostrará solo accesorios desbloqueados del perfil activo, permitirá alternar equipado/quitar y tendrá un cierre claro para regresar al juego.

Alternativa descartada: un menú de tienda o una pantalla obligatoria al obtener el logro. Añadiría una ruta de navegación no autorizada y podría interrumpir la experiencia pedagógica.

### 2. Estado cosmético separado por namespace

La composición equipada se guardará en un registro local versionado asociado al namespace del perfil. La escritura será atómica desde la perspectiva de la UI; la lectura validará IDs, slots y perfil, y ante corrupción o cuota permitirá jugar en memoria con aviso honesto. El registro de desbloqueos de #72 será de solo lectura para este flujo: equipar no puede otorgar ni quitar recompensas.

Alternativa descartada: reutilizar estrellas o evidencia educativa como fuente de selección. Mezclaría dominios y rompería aislamiento y trazabilidad.

### 3. Celebración como evento idempotente y no bloqueante

El cierre procesará el logro una sola vez y entregará al componente de celebración un payload con ID estable, texto localizado y `audio_id` opcional. La celebración renderizará texto antes de solicitar audio; Continuar no dependerá de `ended`, `canplay` ni de una red. Cambio de ruta, locale o mute cancelará la voz activa mediante el contrato existente.

Alternativa descartada: reproducir la celebración desde cada renderizado de la vista. Provocaría duplicados y felicitaciones repetidas.

### 4. Editorial independiente del audio

La matriz de eventos se validará contra fixtures locales y, cuando exista acceso editorial autorizado, contra las columnas independientes del TSV. Un faltante conserva texto y produce un diagnóstico con URL, ID, locale y error; no se crea un archivo sustituto. Los fixtures prueban contrato y no pretenden demostrar transporte de MP3.

Alternativa descartada: contar o descargar nuevamente el inventario. No aporta evidencia al alcance #74 y contraviene la separación editorial/audio.

### 5. Verificación navegador local reproducible

Se ampliarán pruebas unitarias/integración para persistencia, perfiles, idempotencia, mute y faltantes, y una prueba de navegador local para el recorrido visible en móvil 360 px, tablet y escritorio. El executor configurado correrá los comandos declarados con mocks/fixtures y bloqueará la red externa; no se delegarán estas comprobaciones automatizables a validación humana.

## Risks / Trade-offs

- [Riesgo] El almacenamiento local puede estar bloqueado o corrupto → [Mitigación] mantener memoria temporal, aviso honesto y juego funcional; probar cuota, JSON inválido y recarga.
- [Riesgo] Un accesorio no es compatible con el estado visual → [Mitigación] reutilizar la validación de slots/anclas de #73 y conservar la última composición válida.
- [Riesgo] Un callback de audio llega después de cambiar de locale o vista → [Mitigación] token de solicitud y cancelación determinista del reproductor.
- [Riesgo] Texto nuevo queda fuera de un locale → [Mitigación] inventario de claves con validación de placeholders y pruebas de `es-419`, `pt-BR` y `en-US` antes de declarar el Change listo.
- [Riesgo] El TSV no contiene un ID esperado → [Mitigación] registrar discrepancia concreta y conservar fallback textual; no bloquear el juego ni inventar recursos.
- [Riesgo] La superficie de vestuario se vuelve una obligación de navegación → [Mitigación] mantener Continuar siempre disponible y probar que la celebración no abre vestuario por defecto.
