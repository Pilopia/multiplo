# Mundo Trío (#266), rama de trabajo

El recorrido incluye acceso directo en el mapa, diez distribuciones, la comparación cuando cambia el arreglo, prácticas breves, siete series y diez corrales. Los dibujos son vectores locales y la partida se conserva por perfil, sin red nueva. El retrato de la isla solo aparece en el mapa y en la ronda 3×1. Esta rama no se ha liberado ni se considera lista para producción.

## Audio y verificación pendientes
El componente reutiliza tomas editoriales existentes para preguntas de multiplicación, `numero_001` a `numero_030`, `evento_instruccion_contar`, `adv_series_gap_instruction`, `adv_retry_01` y `evento_acierto_01`. El texto reproducible funciona con estas tomas y las secuencias destacan piezas mientras se reproduce cada número. El resto del recorrido mantiene los textos visibles en español, inglés y portugués sin adjudicarles una voz inexistente ni cargar un audio de otro mundo.

Antes de solicitar entrega faltan estas locuciones en cada idioma y los efectos siguientes:

- Diez instrucciones específicas de las escenas (resolver sin usar audios de Ruedas/Manzana).
- Explicación del reparto de cada escena y ocho comparaciones donde aplica la inversa. La línea visible de comparación puede ser una toma común; las operaciones distintas pueden reutilizar números/preguntas solo si la voz reproduce exactamente lo que se muestra.
- Introducción exacta del reto del establo y mensaje final del mundo.
- Efectos propios: pío, zumbido, redoble, estampida y movimiento hacia los corrales. Hay realimentación general de acierto, no sustituye estos efectos.

Pruebas locales: `node --test tests/mundo-trio-plan.test.js` y `node --test tests/mundo-trio-e2e.test.js` (Chromium). El navegador cubre acceso sin prerrequisito, marco móvil, conteo automático, repetición de pregunta, final completo y recuperación local. No se verifica audio aún inexistente y ninguna prueba requiere un sitio público.

### Lote editorial preparado

`node scripts/export-mundo-trio-narration.mjs` exporta el JSON de trabajo (90 entradas), desde la misma fuente que alimenta la pantalla. Cada idioma tiene diez consignas `mt_prompt_N`, diez explicaciones `mt_explain_N`, ocho igualdades `mt_equal_N` y dos líneas del establo y cierre. No se recrean preguntas, números, series ni celebraciones del catálogo existente. Los efectos son un lote separado.

Los clips editoriales nuevos se reconocen solo si coinciden el identificador, idioma y texto en el manifiesto validado de `assets/audio/mundo-trio`. El registro del paquete no contiene MP3 vacíos ni afirma que esas voces estén grabadas. La voz editorial común de conteo sigue disponible cuando falta una explicación propia. Tras generar el audio, revisar que las locuciones no estén cortadas y que en el juego el conteo espere el final de la explicación. No publicar ni desplegar como parte de esta preparación.
