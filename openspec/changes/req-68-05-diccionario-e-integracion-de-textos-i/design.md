# Design

## Context

La resolución de locales y el selector existen desde #59; #62 fijó el
inventario real, el contrato tipado y la frontera editorial; #67 aporta el
patrón de diccionario completo para PT. Este Change extiende esas fuentes para
`en-US` después de #67, preservando el juego invitado, los namespaces de
progreso/checkpoint y el fallback textual. La motivación está en
`proposal.md`; los contratos observables están en los dos deltas de `specs/`.

## Goals / Non-Goals

**Goals:**

- Completar el catálogo inglés del inventario real de #62 con glosario,
  placeholders, plurales, vistas, accesibilidad, PWA y estados de error.
- Reutilizar `js/i18n-contract.js`, `js/i18n-inventory.js`,
  `js/editorial-contract.js`, el resolver/selector existente y los consumidores
  actuales, manteniendo una sola ruta de resolución.
- Separar texto visible, glosario y mapeo evento/clave/`audio_id`, con acceso al
  TSV editorial independiente del audio y fixtures sintéticos para QA.
- Activar EN por cierre determinista de cobertura y demostrar continuidad de
  texto, `lang`, progreso, checkpoint, identidad, responsive y accesibilidad.

**Non-Goals:**

- No inventar columnas TSV, vistas, eventos, audio IDs, narración ni contenido
  posterior a la matriz de #62.
- No importar, producir, sintetizar, transcribir, auditar nuevamente ni usar
  MP3, TTS o STT en runtime; #75–78 conserva la integridad de archivos concretos.
- No crear backend, CMS, servicio editorial, API, almacenamiento remoto ni
  infraestructura; no modificar Pages, DNS, Cloudflare, workflows, base path,
  otros repositorios, mini me o desplegar.
- No reabrir #53 o #11 ni exigir catálogos de fases posteriores.

## Decisions

1. **Extender las fuentes existentes de i18n y editorial.** El catálogo EN se
   integra en los contratos y consumidores ya usados por #59/#62/#67. Se
   descarta una segunda tabla o resolver porque permitiría divergencias entre
   selector, cobertura y textos visibles.

2. **Usar la matriz real como límite.** La cobertura se congela en las vistas y
   plantillas alcanzables de #62. Una clave visible fuera de ella se reporta,
   pero no se convierten requisitos futuros en entradas de este Change.

3. **Consumir solo columnas inglesas reales del TSV.** El acceso editorial
   valida los nombres existentes y registra URL, ID, locale y error cuando falla.
   El mapeo mantiene evento, clave y `audio_id` opcional; no deriva nombres ni
   copia el guion TTS como texto visible.

4. **Activar por cobertura completa, no por porcentaje.** La preferencia lógica
   puede conservar EN mientras está incompleto, pero el locale operativo solo
   cambia cuando todas las claves, parámetros, plurales y mapeos pasan. Esto
   evita mezclas de idiomas.

5. **Tratar locale como presentación, no identidad.** El cambio actualiza
   mensajes y `lang`, pero reutiliza exactamente el namespace de invitado/perfil,
   checkpoint, evidencia, sesión y progreso. Se descarta serializar un progreso
   por idioma.

6. **Validar externalidades con fixtures y browser executor.** Las pruebas
   unitarias usan fixtures sintéticos y red bloqueada. El executor configurado
   ejecuta los recorridos de navegador, viewports, foco y responsive durante
   Apply/Verify; las comprobaciones físicas quedan fuera del bloqueo técnico.

## Risks / Trade-offs

- **[Riesgo]** Un texto inglés largo puede desbordar una vista estrecha. →
  Mitigar con fixtures representativos, E2E en 360 px/tablet/escritorio y
  assertions de overflow, recorte y foco.
- **[Riesgo]** Una traducción puede perder un placeholder o invertir la
  semántica matemática. → Validar parámetros, plurales, factores 1–10,
  `a × b = a grupos de b` y render de cantidades sintéticas.
- **[Riesgo]** TSV inaccesible o columnas diferentes a las esperadas. → Mantener
  el acceso editorial separado, registrar el error concreto y usar fixture
  contractual sin inventar archivos ni nombres.
- **[Riesgo]** El cambio de locale sobrescribe progreso o checkpoint. → Probar
  ES → EN → PT y recarga con navegador ES usando el mismo namespace y estado.
- **[Riesgo]** Un `audio_id` no disponible bloquee el juego. → Permitir ausencia
  explícita y comprobar siempre el texto equivalente y `audioFallback`.

## Migration Plan

1. En Apply, congelar el inventario de #62 y añadir catálogo, glosario, matriz y
   fixtures `en-US` en las rutas editoriales existentes.
2. Extender validadores y consumidores sin cambiar la resolución ni el
   almacenamiento de progreso; retirar solo duplicados o hardcodeados que se
   demuestren sustituidos.
3. Ejecutar las pruebas declaradas y los E2E locales con red externa bloqueada;
   registrar comandos, resultados y cualquier diagnóstico editorial.
4. Marcar EN operativo únicamente tras cobertura completa. Si falla, conservar
   la preferencia lógica y mantener el locale operativo anterior.
5. Rollback: retirar únicamente catálogo/matriz/fixtures EN del candidato,
   conservando resolver, progreso, contratos y cambios anteriores; no hay
   migración destructiva ni despliegue en este Change.

## Open Questions

No quedan preguntas abiertas que cambien los contratos o el desglose. La
disponibilidad concreta del TSV se resolverá en Apply/Verify con acceso
editorial autorizado o fixture sintético, conservando el diagnóstico exacto si
no está disponible.
