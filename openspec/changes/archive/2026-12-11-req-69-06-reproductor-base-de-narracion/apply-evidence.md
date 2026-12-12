# Evidencia de Apply — Request #69

## Base y límites

- Base local verificada con `git log`: `82e7106` (`origin/main`), merge de `#98` que integra el cierre de #68 (`doc-close-68-05-diccionario-e-integracion-de-textos-i`).
- Módulo i18n existente: `js/i18n-contract.js`; evento local: callback `onLanguageChange` y `multiplo:languagechange`.
- Módulo de audio existente: `js/star-guide.js`; los callers siguen seleccionando clips en `js/fola-catalog.js`.
- Fixture local sintético: `tests/fixtures/narration-audio-fixtures.js`; no contiene MP3/WAV binarios ni solicita red.

## Integración implementada

`js/narration-audio-player.js` recibe únicamente `audioId`/`locale`, usa resolver y fábrica inyectables, mantiene una generación activa, cancela por solicitud/evento/ruta/locale e ignora callbacks tardíos. Los resultados estructurados incluyen `audio_id`, locale, URL cuando existe, error concreto, fallback textual y `retry: false`.

`js/app.js` cancela el coordinador de narración antes de persistir/aplicar el cambio de locale; no crea un segundo resolver i18n ni selecciona eventos editoriales. La navegación existente mantiene la cancelación de voz.

## Comandos reproducibles

```text
node --test tests/request-69-narration-audio-player.test.js tests/i18n-contract.test.js tests/request-59-language-selector.test.js tests/request-68-english-editorial.test.js tests/request-33-celebration.test.js
```

Resultado de Apply: 24 pruebas, 24 `pass`, exit code 0.

Los fixtures cubren `es-419`, `pt-BR`, `en-US`, ausencia, URL inválida, corrupción sintética y rechazo de `play()`. No se consultó red ni se comprobaron MP3 concretos.

