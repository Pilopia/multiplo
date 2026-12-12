# Design

## Context

Request #75 ya aporta `js/editorial-manifest-importer.js`, el esquema de manifiesto, diagnósticos de preflight y fixtures sintéticos. `js/editorial-contract.js` valida el mapeo editorial y expone resolución por `locale` + `audio_id`; `js/narration-audio-player.js` mantiene la reproducción local inyectable, cancelación y fallback. Este Change debe conectar esas fronteras para `es-419` sin convertir la PWA en importador o cliente de red.

## Goals / Non-Goals

**Goals:**

- Importar y validar el subconjunto `es-419` del lote aprobado con el tooling existente.
- Producir un manifiesto ordenado, idempotente y auditable, con diagnóstico por recurso y estado de pendientes.
- Hacer que el mapeo y el reproductor consulten solo la entrada local validada del `audio_id` español solicitado.
- Verificar fallos de ausencia, corrupción, discrepancia, cancelación, fallback textual y ausencia de reintentos mediante pruebas locales y navegador configurado.
- Mantener una separación explícita entre evidencia de fixtures, preflight de transporte y cualquier evidencia editorial real autorizada.

**Non-Goals:**

- Descargar, contar o certificar nuevamente los 1.923 MP3 o los otros locales.
- Generar, sintetizar, transcribir o escuchar audio; añadir TTS/STT, red de runtime o dependencias nuevas.
- Cambiar la PWA, Pages, DNS, Cloudflare, workflows, base path, API común, backend, otros repositorios o mini me.
- Reabrir #53, ejecutar el issue histórico completo de #60, auditar producción o anticipar #77–#78.
- Crear nuevos textos de producto sin necesidad; si apareciera una clave nueva durante Apply, deberá entregarse en `es-419`, `pt-BR` y `en-US` dentro del mismo Change o requerir actualización previa del plan.

## Decisions

### Reutilizar el importador y filtrar el slice es-419 en la entrada

El flujo usará `importEditorialManifest`, `runPreflight`, `serializeManifest` y `fixtureEvidence` de #75. La selección del lote se hará en la entrada o fixture del Change, validando que cada fila procesada sea `es-419` y que el resultado esperado sea el conjunto de 641 IDs aprobados; no se duplicará el parser ni se agregará un segundo manifiesto.

Alternativa rechazada: crear un importador específico español. Duplicaría validaciones y permitiría que los dos manifiestos diverjan.

### Manifiesto y diagnósticos son la fuente local de resolución

La matriz editorial continuará siendo la fuente de texto, evento y `audio_id`; el manifiesto solo autoriza reproducción cuando la entrada coincide por `locale` + `audio_id` y tiene `status: validated`. Los diagnósticos permanecerán separados de las entradas válidas y conservarán URL, ID, locale y regla/error. Un estado ausente o no validado no se transforma en una ruta aproximada.

Alternativa rechazada: resolver por nombre de archivo, evento parecido o idioma disponible. Rompería la identidad del audio y ocultaría discrepancias editoriales.

### Resolver inyectable con guardia estricta de locale

El consumidor pasará una función local derivada del manifiesto al `NarrationAudioPlayer`. La función devolverá únicamente el recurso `es-419` solicitado en este Change; el reproductor conservará la cancelación de #69 y devolverá un fallo controlado con `textFallback` cuando no haya recurso. No se agregará lectura de Drive ni un fetch de manifiesto al abrir la aplicación.

Alternativa rechazada: modificar el reproductor para buscar fallbacks automáticos. El contrato existente exige no sustituir locales y mantener el juego funcional con texto.

### Idempotencia por identidad y bytes, sin mutar originales

La importación mantendrá la clave `locale:audio_id`, el orden canónico y la serialización estable. Repetir el comando contra los mismos inputs produce el mismo manifiesto; los archivos fuente se leen y no se escriben. Si un ID se repite con contenido incompatible, se registra ambigüedad y se rechaza esa asociación.

### Evidencia separada y QA sin red

Las pruebas usarán el fixture de MP3 sintético de #75 y fixtures adicionales mínimos solo si son necesarios para cubrir ausencia/corrupción. Una prueba de bloqueo de transporte deberá fallar si intenta acceder a URL externa. El E2E de navegador se ejecutará contra servidor local con Chromium configurado, y su evidencia distinguirá resultado observable de una afirmación de escucha real.

## Risks / Trade-offs

- **[El TSV o Drive no es accesible para el ejecutor]** → Registrar el resultado de preflight como bloqueado/no confirmado y continuar solo con fixtures, sin certificar los 641 recursos reales.
- **[El lote real contiene menos recursos válidos que los esperados]** → Reportar cada pendiente y mantener el estado incompleto; no rellenar con otro idioma ni archivos ficticios.
- **[Duración o decodificación dependen del formato]** → Reusar el parser de MP3 de #75, conservar el error concreto y probar bytes sintéticos; no aceptar una entrada no verificable como válida.
- **[Un callback viejo cambia el estado del reproductor]** → Mantener generación/cancelación y añadir regresión de callback tardío en el conector `es-419`.
- **[Se confunde fixture con acceso real]** → Incluir provenance y evidencia de transporte separadas en el manifiesto/informe, y prohibir lenguaje de certificación cuando el preflight falle.
- **[El tamaño del lote afecta tiempos locales]** → No incluir los 641 binarios en el repositorio si el acceso no está disponible; probar el contrato con fixtures representativos y reportar el bloqueo concreto.

## Migration Plan

No hay migración de producción ni despliegue. En Apply se añadirán o ajustarán solo tooling, fixtures, manifiesto local, conector y pruebas del Change; se ejecutarán las validaciones unitarias y E2E declaradas. Si la integración falla, el rollback consiste en retirar esos artefactos del mismo PR, dejando intactos los originales, el juego invitado y el contrato de #75.

La integración completa solo podrá declararse cuando el manifiesto requerido no tenga pendientes y las pruebas observen el resolver `es-419`; un bloqueo editorial externo se conservará como bloqueo, no como éxito parcial.
