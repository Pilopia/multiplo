# Design

## Context

La base existente ya concentra el contrato en `js/i18n-contract.js` y el inventario en `js/i18n-inventory.js`, con resolución desde `js/app.js` y pruebas en `tests/i18n-contract.test.js`, `tests/i18n-contract-e2e.test.js` y `tests/request-59-language-selector-e2e.test.js`. Los eventos y fallback de voz están en `js/fola-catalog.js`, `js/fola-adventure-text.js` y `js/star-guide.js`; las vistas y metadatos PWA parten de `index.html`. El Change se apoya en esas fuentes, en los catálogos/fixtures versionados y en la continuidad de #59, sin crear una segunda resolución i18n ni modificar el contrato de audio.

## Goals / Non-Goals

**Goals:**

- Convertir el inventario de cadenas reales en una cobertura auditable de `es-419`, incluyendo variables, plurales, errores, accesibilidad y offline.
- Mantener una única ruta de resolución y un estado explícito de cobertura: lógico, fixture o operativo.
- Versionar glosario y matriz de eventos con referencias de audio opcionales, separando UI, original editorial y guion TTS.
- Probar recorrido real en navegador local con red bloqueada, perfiles sintéticos y viewports 360 px, tablet y escritorio.
- Registrar fallos de insumo externo con URL, locale/ID y error sin bloquear la UI independiente.

**Non-Goals:**

- No importar, generar, sintetizar, transcribir, transportar ni volver a auditar MP3; #75–78 conserva esa responsabilidad.
- No activar otros locales incompletos, traducir fases futuras, implementar #67/#68/narración ni reabrir #53 o #11.
- No añadir backend, CMS, dependencia externa, TTS/STT en runtime, telemetría, datos infantiles reales ni cambios de infraestructura o despliegue.

## Decisions

1. **Extender los contratos existentes mediante capacidades editoriales nuevas.** Se reutilizan `i18n-contract`, `i18n-inventory`, el resolver de #59 y el routing de Fola. Se descarta un diccionario paralelo porque duplicaría validación y permitiría divergencia entre clave visible y audio.
2. **Usar un inventario como fuente de cobertura, no como catálogo de pantallas futuras.** Cada vista alcanzable registra claves y contexto; la completitud se calcula contra ese conjunto y contra fixtures del contrato. Se descarta exigir un catálogo global de todas las fases del roadmap.
3. **Separar tres representaciones editoriales.** La clave/cadena visible de UI, `texto_es_original` y `texto_es_tts_v4` permanecen en campos distintos; `audio_id` solo se copia si está presente en el TSV o catálogo aprobado. Se descarta usar el guion TTS como texto visible.
4. **Habilitar por estado de cobertura cerrado.** El locale lógico puede conservarse mientras el operativo permanece en el catálogo vigente; solo un resultado sin claves faltantes, inválidas o sin traducir marca `es-419` completo. Se descarta activar por porcentaje o por ausencia de errores en una sola vista.
5. **Validar con artefactos sintéticos y navegador local.** Las pruebas mockean el insumo TSV y bloquean red; las comprobaciones E2E usan el executor configurado para navegación, eventos, viewports y foco. Se descarta pedir navegación pública o validación física como sustituto del E2E automatizable.
6. **Retiro limitado y trazable.** Si aparecen cadenas hardcodeadas o rutas duplicadas que reemplaza este Change, se migran al inventario y se eliminan solo con prueba de ausencia/regresión; no se hará una limpieza general de textos no alcanzables.

## Risks / Trade-offs

- [Riesgo] El inventario puede quedar desfasado al añadir una vista durante el desarrollo → [Mitigación] validar referencias de vistas alcanzables y fallar ante claves UI no inventariadas.
- [Riesgo] Una fila TSV puede tener texto editorial distinto del visible → [Mitigación] conservar columnas separadas y exigir matriz con clave UI y campos editoriales independientes.
- [Riesgo] El acceso al TSV puede no estar disponible → [Mitigación] usar fixture sintético, registrar URL/error exacto y continuar validando cadenas no dependientes.
- [Riesgo] Un audio ausente puede ocultar un error de copy → [Mitigación] validar texto equivalente y matemática sin depender de reproducción ni crear audio.
- [Riesgo] Cadenas largas pueden romper móvil o foco → [Mitigación] pruebas E2E en 360 px, tablet y escritorio con assertions de overflow, foco y nombres accesibles.

## Migration Plan

1. En Apply, congelar el inventario de vistas reales posterior a #59 y añadir glosario, catálogo `es-419`, matriz y fixtures sintéticos bajo las rutas editoriales existentes.
2. Integrar las claves en los consumidores existentes, preservar fallback, invitado, sesiones/perfiles y eventos Fola; migrar y retirar únicamente duplicados demostrados.
3. Ejecutar unitarias, validación de contrato y E2E local con red bloqueada, errores 401/403/423/429/red y viewports configurados.
4. Marcar `es-419` operativo solo tras la comprobación de cobertura completa; no hay despliegue en este Change.
5. Rollback: conservar el catálogo anterior y dejar `es-419` como preferencia lógica no operativa si alguna validación falla; revertir solo los cambios editoriales del candidato sin tocar migraciones, historial o infraestructura.

## Open Questions

No quedan preguntas abiertas que cambien el contrato o el desglose. La URL/permiso concreto del TSV se resolverá durante Apply/Verify usando el insumo autorizado o el fixture sintético, registrando el error exacto si no está disponible.
