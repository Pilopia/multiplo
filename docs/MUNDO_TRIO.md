# Mundo Trío (#266), rama de trabajo

El recorrido incluye acceso directo en el mapa, diez distribuciones, la comparación cuando cambia el arreglo, prácticas breves, siete series y diez corrales. Los dibujos son vectores locales y la partida se conserva por perfil, sin red nueva. El retrato de la isla solo aparece en el mapa y en la ronda 3×1. Esta rama no se ha liberado ni se considera lista para producción.

## Audio y verificación pendientes
El componente reutiliza tomas editoriales existentes para preguntas de multiplicación, `numero_001` a `numero_030`, `evento_instruccion_contar`, `adv_series_gap_instruction`, `adv_retry_01` y `evento_acierto_01`. El texto reproducible funciona con estas tomas y las secuencias destacan piezas mientras se reproduce cada número. Las consignas, explicaciones, igualdades y mensajes nuevos permanecen visibles en los tres idiomas, con reproducción de las tomas propias cuando están disponibles.

La rama ya contiene las 90 locuciones propias en español, inglés y portugués para las diez consignas, diez explicaciones, ocho igualdades y dos mensajes del establo y cierre. Cada toma se asocia al texto exacto mediante el manifiesto propio. Los efectos propios son pío al acertar la pregunta de los nidos, zumbido/redoble/estampida tras validar el reparto correspondiente y cascos cada vez que entran tres caballos. Son sonidos puntuales sin música: preceden a la voz y no se disparan por error o al recuperar un corral.

Pruebas locales: `node --test tests/mundo-trio-plan.test.js` y `node --test tests/mundo-trio-e2e.test.js` (Chromium). El navegador cubre acceso sin prerrequisito, marco móvil, conteo automático, repetición de pregunta, final completo y recuperación local. Con el manifiesto de Trío, las pruebas también observan reproducción real de la locución, orden explicación → conteo y clips de cierre; ninguna usa un sitio público.

### Lote editorial preparado

`node scripts/export-mundo-trio-narration.mjs` exporta el JSON de trabajo (90 entradas), desde la misma fuente que alimenta la pantalla. Cada idioma tiene diez consignas `mt_prompt_N`, diez explicaciones `mt_explain_N`, ocho igualdades `mt_equal_N` y dos líneas del establo y cierre. No se recrean preguntas, números, series ni celebraciones del catálogo existente. Los cinco efectos se produjeron por separado en ElevenLabs Sound Effects v2 y se empaquetan como WAV mono PCM. El relincho de Manzana no sustituye el sonido de cascos de Trío.

Los clips editoriales nuevos se reconocen solo si coinciden el identificador, idioma y texto en el manifiesto validado de `assets/audio/mundo-trio`. El paquete no contiene MP3 vacíos; el manifiesto registra proveedor, idioma, texto e integridad de todas las tomas. La voz editorial común de conteo sigue disponible cuando falta una explicación propia. Tras generar el audio, revisar que las locuciones no estén cortadas y que en el juego el conteo espere el final de la explicación. No publicar ni desplegar como parte de esta preparación.
