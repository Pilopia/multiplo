# Design

## Context

La resolución de locales y el selector ya existen desde #59; #62 dejó el inventario editorial real, el patrón de cobertura completa, el glosario y la matriz de eventos como capacidades reutilizables. El diseño de #67 debe añadir únicamente el catálogo y la evidencia editorial de `pt-BR`, usando las mismas fronteras de UI, progreso, fallback y audio, sin crear otra resolución i18n ni otra fuente de textos.

## Goals / Non-Goals

**Goals:**

- Añadir un catálogo portugués brasileño auditable para el inventario real de #62, con claves, parámetros, plurales, glosario y estados de cobertura.
- Reutilizar la resolución de locale, el selector, los namespaces de progreso/checkpoint y los consumidores existentes para que ES/PT cambien solo la presentación.
- Separar la cadena visible `pt_BR`, el guion `texto_pt_BR_tts_v4` y las referencias opcionales `audio_id`, con fixtures sintéticos y errores editoriales trazables.
- Probar la experiencia real con textos largos, foco y fallback en navegador local a 360 px, tablet y escritorio; dejar al executor configurado las comprobaciones browser automatizables durante Apply/Verify.

**Non-Goals:**

- No inventar vistas, fases, eventos, audio IDs, narración futura ni un CMS, backend o servicio editorial.
- No importar, generar, sintetizar, transcribir, transportar ni auditar nuevamente MP3; #75–78 conserva la verificación de MP3 concretos.
- No traducir ni habilitar `en-US` antes de #68, no reabrir #53 o #11, ni alterar la matriz de fases posteriores.
- No modificar Pages, DNS, Cloudflare, workflows, base path, API común, otros repositorios, mini me, datos infantiles reales o despliegues.

## Decisions

1. **Extender las fuentes de #62, no crear una segunda ruta.** El catálogo portugués se añadirá al inventario/contratos editoriales que ya consumen el resolver de #59 y los consumidores existentes. Esto evita divergencia entre selector, UI, cobertura y fallback. Un diccionario paralelo se descarta porque permitiría que una clave visible y una clave de audio quedaran desalineadas.

2. **Usar el inventario real como límite de cobertura.** La lista exigible se congela a partir de las vistas y plantillas efectivamente alcanzables de #62. La validación fallará ante una clave visible fuera del inventario, pero no exigirá pantallas futuras. Se descarta construir un catálogo general de todo el roadmap.

3. **Separar representación visible y editorial.** `pt_BR` alimenta la cadena editorial/UI portuguesa; `texto_pt_BR_tts_v4` queda reservado al guion; `id` identifica la fila; `audio_id` solo se conserva cuando la matriz o fuente aprobada ya lo contiene. Se descarta usar el guion TTS como texto visible.

4. **Activar por cierre de cobertura, no por porcentaje.** El estado lógico puede recordar la preferencia PT, pero el estado operativo solo cambia cuando todas las claves asignadas, placeholders, plurales, mapeos y validaciones pasan. Se descarta habilitar parcialmente para evitar mezcla de idiomas.

5. **Preservar estado por namespace.** El cambio de locale reutilizará la identidad existente del progreso y checkpoint; no modifica semilla, evidencia, sesión, perfil ni historial. Se descarta serializar una copia portuguesa del progreso, porque idioma es preferencia de presentación y no identidad de datos.

6. **Validar externalidades con fixtures.** El TSV canónico se representa mediante mock/fixture; si el acceso autorizado falla, se registra URL, ID, locale y error exactos y se continúan las comprobaciones independientes. Las pruebas no navegan a Drive, MP3, API pública ni sitios externos.

7. **Browser QA automatizable queda en Apply/Verify.** El executor configurado ejecutará navegación, cambio de locale, recorridos, viewports, foco, overflow y continuidad; no se delegan esas comprobaciones al operador o a validación humana. Las comprobaciones físicas de dispositivos quedan fuera del bloqueo técnico y pueden seguir como seguimiento post-merge.

## Risks / Trade-offs

- **[Riesgo]** Un texto portugués largo puede romper una vista estrecha o un nombre accesible. **Mitigación:** fixtures de longitud representativa y E2E en 360 px, tablet y escritorio con assertions de overflow, recorte y foco.
- **[Riesgo]** Una traducción puede invertir la orientación matemática o perder un placeholder. **Mitigación:** validar factores 1–10, `a × b = a grupos de b`, variables, pluralización y casos sintéticos de render.
- **[Riesgo]** La matriz puede incluir un evento o audio inexistente. **Mitigación:** validar cada fila contra eventos y claves reales, rechazar IDs inventados y permitir `audio_id: null` explícito.
- **[Riesgo]** El TSV puede ser inaccesible durante QA. **Mitigación:** mock sintético con registro de URL/ID/locale/error y validación independiente de la UI.
- **[Riesgo]** El cambio de idioma podría sobrescribir progreso. **Mitigación:** prueba de continuidad ES → PT → ES sobre el mismo namespace, checkpoint, evidencia y perfil sintéticos.

## Migration Plan

1. En Apply, congelar el inventario real posterior a #62 y añadir el catálogo, glosario, matriz y fixtures `pt-BR` en las rutas editoriales existentes.
2. Integrar las claves en los consumidores ya usados por #59/#62, conservar fallback textual y retirar solo duplicados o cadenas sustituidas de forma demostrable.
3. Ejecutar validación unitaria con red bloqueada y E2E local con executor configurado para cobertura, errores, responsive, foco, fallback y cambio de idioma.
4. Marcar `pt-BR` operativo únicamente tras cobertura completa; si falla, conservarlo como preferencia lógica/fixture sin activar y dejar ES operativo.
5. Rollback: retirar solo el catálogo/matriz/fixtures portugueses del candidato y conservar el resolver, progreso, historial, infraestructura y contratos anteriores sin migraciones destructivas.

## Open Questions

No quedan preguntas abiertas que cambien el contrato o el desglose. La disponibilidad concreta del TSV se resolverá durante Apply/Verify con el acceso editorial autorizado o el fixture sintético, registrando el error exacto si no está disponible.
