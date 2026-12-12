# Tasks

## 1. Inventario y fuentes editoriales

- [x] 1.1 Confirmar la integración de #67 y congelar el inventario de vistas y
  plantillas reales de #62; derivar las entradas `en-US` con clave, contexto,
  parámetros, plurales, vista y estado de cobertura, excluyendo fases futuras.
- [x] 1.2 Auditar `js/i18n-contract.js`, `js/i18n-inventory.js`,
  `js/editorial-contract.js` y los consumidores de #59/#62/#67; reutilizar una
  sola fuente de resolución y detectar cadenas alcanzables fuera del inventario.
- [x] 1.3 Crear el glosario EN con lenguaje infantil natural, marca `Múltiplo`,
  Fola solo como identificador técnico y semántica `a × b = a grupos de b`;
  verificar factores 1–10, ausencia de tabla 11 y juego invitado gratuito.

## 2. Catálogo y activación controlada de EN

- [x] 2.1 Completar las entradas `en-US` de bienvenida, continuidad, actividad,
  ayudas, retos, recompensas, adultos, ajustes, autenticación, PWA/offline,
  accesibilidad y errores 401/403/423/429/red.
- [x] 2.2 Integrar EN en los consumidores existentes y preservar el enlace
  exacto `https://pilopia.com/familias/`, selección adulta explícita, perfiles
  aislados, modo invitado y fallback textual.
- [x] 2.3 Extender la comprobación de completitud para habilitar EN solo sin
  faltantes, errores, placeholders incompatibles o mezcla de idiomas; verificar
  estados incompleto/completo y preferencia lógica separada de la operativa.
- [x] 2.4 Comprobar que ES, PT y EN quedan disponibles según su cobertura y que
  locales de fases posteriores usan fixtures sin habilitarse; preservar FIFO
  `#53 → #58 → #59 → #62 → #67 → #68` sin reabrir #53 o #11.

## 3. TSV, glosario y mapeo de eventos

- [x] 3.1 Añadir la matriz versionada `vista/evento → clave → audio_id` para las
  entradas inglesas existentes, permitiendo `audio_id` ausente y rechazando
  eventos, claves o IDs inventados.
- [x] 3.2 Integrar el fixture/mock del TSV canónico usando únicamente sus
  columnas inglesas reales; validar que el texto visible, glosario y guion no se
  sustituyen entre sí y que el acceso TSV es independiente del audio.
- [x] 3.3 Registrar errores de acceso editorial como URL/ID/locale/error y
  mantener validables las cadenas no dependientes del TSV, sin crear archivos
  ficticios ni sustituir EN por otro idioma.
- [x] 3.4 Mantener `audio_id` opcional, texto equivalente y `audioFallback` sin
  importar, producir, sintetizar, transcribir o usar MP3/TTS/STT en runtime.

## 4. Progreso, selector, responsive y retiro seguro

- [x] 4.1 Verificar EN frente a navegador ES y el ciclo ES → EN → PT → ES sobre
  progreso, checkpoint, sesión, evidencia, namespace e identidad sintéticos;
  comprobar que solo cambia presentación y `lang`.
- [x] 4.2 Verificar selector en encabezado/ajustes, endónimos, teclado, toque,
  lector de pantalla, foco visible y evento de cambio; actualizar `lang="en-US"`
  sin alterar progreso.
- [x] 4.3 Retirar solo textos hardcodeados o rutas editoriales duplicadas que se
  demuestren sustituidas por EN; repetir pruebas afectadas y registrar búsqueda.
- [x] 4.4 Asignar al executor configurado los E2E browser del recorrido EN en
  360 px, tablet y escritorio, con textos largos, overflow, foco, accesibilidad,
  fallback, PWA y falta de audio; no delegar navegación al operador.

## 5. QA local y cierre del Change

- [x] 5.1 Añadir/actualizar pruebas unitarias de contrato, cobertura, glosario,
  matemática, plurales, TSV, matriz, locale incompleto/completo, continuidad y
  errores usando mocks y datos sintéticos; ejecutar el comando pertinente de
  `package.json` con red externa bloqueada.
- [x] 5.2 Añadir/actualizar E2E local del recorrido EN, invitado, selector,
  persistencia, fallback, foco, responsive y textos largos con el executor
  configurado, sin URLs públicas, API real ni datos infantiles.
- [x] 5.3 Ejecutar `openspec validate --change
  "req-68-05-diccionario-e-integracion-de-textos-i" --strict` y corregir
  estructura, escenarios Gherkin, trazabilidad y dependencias; conservar la
  evidencia real del comando y resultado.
- [x] 5.4 Revisar el diff contra Request #68, #67 y #62, `docs/TRACEABILITY.md`
  y la Definition of Done; asegurar que solo se actualizan contratos afectados,
  no hay despliegue ni futuros incrementos declarados, y preparar el PR del
  issue tras Apply/Verify.
