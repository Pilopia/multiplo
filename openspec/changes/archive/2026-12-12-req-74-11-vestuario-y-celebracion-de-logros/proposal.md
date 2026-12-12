# Proposal

## Why

Después de integrar el Change del issue #73, Múltiplo ya puede resolver capas gráficas de accesorios, pero todavía necesita una superficie pequeña y opcional para que el jugador equipe o quite únicamente lo que su perfil desbloqueó. También falta cerrar el momento de celebración de un logro: debe ser breve, localizable y no bloquear la continuidad del juego cuando el audio no existe, está silenciado o no puede reproducirse.

Este Change implementa exclusivamente el incremento del Request #74 y sustituye el fragmento correspondiente del issue histórico #55. Mantiene la secuencia FIFO, el juego invitado, el dominio pedagógico y el contrato editorial/audio vigente; no reabre #53 ni ejecuta el issue disabled #11.

## What Changes

- Añadir una superficie o control accesible, opcional y responsive para listar accesorios desbloqueados del perfil activo y equiparlos o quitarlos.
- Persistir la selección cosmética por namespace de perfil, conservarla tras recarga y rechazar accesorios bloqueados, desconocidos o pertenecientes a otro perfil sin mutar el progreso.
- Conectar la obtención idempotente de un logro nuevo con una celebración breve que muestre texto y solicite voz/sonido solo mediante los contratos existentes.
- Permitir continuar inmediatamente sin abrir el vestuario y sin alterar actividades, dominio, estrellas históricas ni desbloqueos pedagógicos.
- Hacer que la celebración respete `es-419`, `pt-BR`, `en-US`, la preferencia de mute, cancelación y fallback textual.
- Extender el inventario/mapeo editorial de eventos de logro y vestuario; registrar faltantes concretos con URL, ID, locale y error sin inventar `audio_id`, archivos ni idiomas.
- Usar fixtures locales de voz, mocks, datos sintéticos y red externa bloqueada; dejar el transporte e integridad de MP3 concretos para los issues #75–#78.
- Mantener sin cambios Pages, DNS, Cloudflare, workflows, base path, API común, otros repositorios, mini me y despliegue.

## Capabilities

### New Capabilities

Ninguna. El comportamiento se expresa como deltas de capacidades OpenSpec existentes.

### Modified Capabilities

- `persistent-achievements-rewards`: incorporar la celebración breve del logro y su continuidad opcional sin alterar las reglas de otorgamiento, aislamiento ni dominio.
- `accessory-layer-composition`: exponer el control opcional de vestuario y persistir la selección equipada por perfil, reemplazando la prohibición histórica de una superficie de vestuario.
- `editorial-voice-mapping`: mapear eventos reales de logro/vestuario y registrar discrepancias concretas del TSV sin fabricar recursos.
- `internationalization-contract`: añadir las claves y estados localizables del control y la celebración, preservando locales completos, fallback y aislamiento.
- `narration-audio-player`: reproducir de forma no bloqueante la celebración mediante fixtures/IDs locales, con mute, cancelación y diagnóstico existente.
- `star-guide-voice-text`: definir el texto, voz/sonido opcional y control de Continuar para la celebración breve.
- `spanish-editorial-completeness`: cubrir las nuevas cadenas y estados `es-419` del vestuario y logro.
- `portuguese-editorial-completeness`: cubrir las nuevas cadenas y estados `pt-BR` del vestuario y logro.
- `english-editorial-completeness`: cubrir las nuevas cadenas y estados `en-US` del vestuario y logro.

## Impact

- **Producto/UI:** una superficie compacta de vestuario, control de equipar/quitar, estado de celebración y acción Continuar, sin menú obligatorio.
- **Estado local:** namespace del perfil activo y persistencia local de la composición equipada; no se crea backend ni sincronización nueva.
- **Editorial/audio:** claves en los tres locales, matriz de eventos y fixtures de voz/sonido; el TSV se consulta separadamente cuando esté autorizado y los faltantes se registran con diagnóstico.
- **Pruebas:** unitarias, integración y navegador local para persistencia, aislamiento, mute, fallback, responsive y continuidad, con red externa bloqueada y datos sintéticos.
- **Dependencias:** integración del Change del issue #73; reutilización de IDs, capas, contratos i18n, reproductor y motor de logros existentes. Los issues #75–#78 no son dependencias de implementación ni se anticipan.
