# Evidencia Apply — Request #83

## Identidad y alcance

- Change: `req-83-20-qa-trilingue-espanol-es-419`
- Repositorio/worktree: `Pilopia/multiplo`, `request-83-20-qa-trilingue-espanol-es-419`
- Base local al iniciar: `3330f9f` (`origin/main`), merge de cierre de #82.
- Dependencia FIFO #82: implementación `9681ecc`, cierre/documentación `2740984` y merge de cierre `3330f9f`.
- Alcance: fragmento de QA de #61; no reabre #53, no ejecuta #54–#61 completos ni incrementos posteriores.
- Red: bloqueada; datos: sintéticos; producción, API pública, Drive, lector físico y dispositivo físico: no ejecutados.

## Implementación

- `tests/fixtures/request-83-qa.js`: censo de superficies existentes, fixtures de los tres locales, mock de red cerrada, matemática dirigida, diagnósticos de audio, detector activo de mezcla de idioma y aislamiento sintético guest/perfil A/perfil B mediante `auth-context`.
- `tests/request-83-qa.test.js`: validaciones unitarias de catálogo/parámetros/pluralización, rechazo efectivo de `mixedLanguage`, recorrido, aislamiento invitado/perfiles, audio negativo y separación TSV/MP3.
- `tests/request-83-qa-e2e.test.js`: Chromium local real en 360 px, tablet y escritorio; locale/lang, invitado, navegación, foco, `page.touchscreen.tap`, mute, autoplay rechazado, `NarrationAudioPlayer` offline con caché vacía y ausencia de tráfico externo.
- `docs/TRACEABILITY.md`: trazabilidad, Gherkin y límites de evidencia de #83.
- `package.json`: scripts `test:req83:unit` y `test:req83:e2e`.

## Comandos ejecutados

| Comando | Resultado |
|---|---|
| `npm run test:req83:unit` | PASS, 6/6, exit 0 |
| `npm run test:req83:e2e` | PASS, 2/2, exit 0 |
| `npm test` | PASS posterior a la corrección: 393 tests, 358 pass, 35 skip, 0 fail, exit 0 |
| `openspec validate --changes "req-83-20-qa-trilingue-espanol-es-419" --json` | PASS, 1/1 Change válido, exit 0 |

Entorno: Node `v22.22.3`, npm `11.16.0`, Chromium local vía `puppeteer-core`. Las trazas reproducibles son las aserciones TAP de las dos E2E; no se generaron capturas persistentes ni se presenta una captura no realizada como evidencia.

Los 35 skips pertenecen a harnesses históricos que requieren artefactos o capacidades explícitamente ausentes; no se presentan como ejecutados.

## Corrección de hallazgos

- La cobertura invitado/perfiles ya no usa literales: escribe y lee estados en tres namespaces sintéticos (guest, perfil A y perfil B), comprueba que cada perfil empieza aislado y verifica que el estado invitado permanece intacto al volver a guest.
- La E2E usa `page.touchscreen.tap` sobre el CTA y espera la sección de niveles visible, demostrando la transición táctil real.
- La E2E carga el módulo local antes de cortar la red, verifica autoplay rechazado, activa offline, emite el evento `offline` y ejecuta `NarrationAudioPlayer` con caché vacía. El resultado observado es `resource-missing`, `textFallback: true`, `retry: false`, sin llamar al resolver y con `navigator.onLine === false`.
- La prueba unitaria consume `REQUEST_83_SYNTHETIC_FIXTURES.mixedLanguage` y exige que el detector rechace el texto español `Jugar gratis` cuando aparece bajo `pt-BR`.

## Sustituciones y limitaciones

Las pruebas históricas de #82 se conservan y las nuevas de #83 cubren el fragmento trilingüe posterior: no se borró cobertura. Los fixtures de TSV y MP3 se representan y validan por separado; no se vuelve a contar ni auditar el inventario aprobado de 1.923 MP3. Los resultados no certifican transporte, producción, aprendizaje, lectura por dispositivo físico ni observación infantil.

## Dictamen Apply

**APTO para la QA local automatizable de #83.** La cobertura efectiva requerida por este Change pasa sus pruebas unitarias y Chromium local con red externa bloqueada. Este dictamen no es certificación de producción, transporte real, audio audible completo ni despliegue.

[PUBLISHED_EVIDENCE source="none"; sha=unknown]
