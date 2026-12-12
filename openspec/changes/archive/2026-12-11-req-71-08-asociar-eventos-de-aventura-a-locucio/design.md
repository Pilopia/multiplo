# Design

## Context

La aplicación ya tiene contratos i18n, catálogo editorial y routing local de narración; el delta de este Change debe conectar eventos reales de la aventura con esas fuentes sin duplicar la resolución ni convertir el TSV o los MP3 en dependencias de runtime. La salida es editorial y auditable: matriz, discrepancias y fixtures locales, manteniendo el fallback textual y el juego invitado.

## Goals / Non-Goals

**Goals:**

- Derivar el inventario de eventos desde los emisores y consumidores reales posteriores a #70, y validarlo contra las claves/audio IDs canónicos de #53.
- Representar cada fila con campos separados para evento, plantilla, locale, ID, texto equivalente, contexto y estado; conservar la procedencia editorial del TSV sin mezclarla con UI.
- Producir diagnósticos deterministas para filas faltantes, no asociadas o incompatibles, y permitir que el resto del catálogo continúe validándose.
- Exponer una frontera de extensión neutral para futuros eventos de logros/recompensas sin ejecutar #74.
- Reutilizar el reproductor y fallback existentes, con pruebas unitarias y E2E locales basadas en mocks y red bloqueada.

**Non-Goals:**

- No cambiar el texto visible, traducir, sustituir locales, fabricar IDs/rutas, importar o generar MP3, ni comprobar transporte o integridad de audio.
- No implementar logros, recompensas, vestuario, nuevos eventos ni el issue original completo de #54.
- No crear un servicio editorial, backend, dependencia remota, TTS/STT, telemetría ni almacenamiento de datos infantiles.
- No modificar Pages, DNS, Cloudflare, workflows, base path, API común, otros repositorios, mini me ni desplegar.

## Decisions

1. **Una matriz editorial versionada, no un mapa paralelo en runtime.** La matriz se construirá sobre el inventario de eventos ya emitidos y las fuentes de #53; los consumidores seguirán usando la resolución i18n/routing existente. Se descarta introducir otro registro de audio porque podría desalinear clave visible, locale e ID canónico.

2. **Campos editoriales independientes.** El ID del TSV, el texto original, el texto equivalente de UI y cualquier guion editorial permanecen en columnas distintas; el `audio_id` solo se copia cuando está aprobado. Se descarta usar el TSV para reemplazar textos o para construir rutas de MP3.

3. **Estados explícitos y discrepancia como salida válida.** Cada fila tendrá un estado de asociación/cobertura que pueda ser incompleto; errores de evento, ID, locale o texto incluirán los valores relevantes. Se descarta rellenar faltantes con heurísticas, traducción automática o IDs derivados.

4. **Extensión declarativa para eventos futuros.** El contrato reservará un punto de extensión con la misma forma de fila para familias futuras, sin registrar implementaciones inexistentes. Se descarta anticipar condiciones de logros/recompensas o hacerlas parte del criterio de cierre.

5. **Fuentes externas desacopladas de QA.** El acceso autorizado al TSV puede aportar evidencia editorial durante Apply, pero las pruebas usarán fixture/mocks y red bloqueada; un error de acceso se registra con URL/ID/locale/error. Se descarta navegar Drive, la API pública o la carpeta MP3 desde pruebas.

6. **Retiro limitado al reemplazo demostrado.** Se auditarán callers/writers del routing y cualquier fragmento heredado de #54; solo se retirará duplicación que quede sustituida por esta matriz y se repetirá la cobertura afectada. No se hará limpieza general de código histórico.

## Risks / Trade-offs

- **[Riesgo]** El inventario de emisores puede omitir un evento alcanzable. **Mitigación:** derivar la lista desde consumidores reales, validarla con una fixture completa y fallar ante eventos sin fila.
- **[Riesgo]** Un ID válido puede apuntar al locale o texto equivocado. **Mitigación:** comprobar la tupla evento/plantilla/locale/ID/texto y emitir diagnóstico concreto sin autocorrección.
- **[Riesgo]** La ausencia del TSV autorizado puede parecer una cobertura incompleta. **Mitigación:** separar el resultado de acceso editorial de las validaciones locales y registrar URL, ID, locale y error exactos.
- **[Riesgo]** Un fallo de audio puede bloquear una transición. **Mitigación:** conservar texto y controles, cancelar solicitudes obsoletas y prohibir reintentos automáticos agresivos.
- **[Riesgo]** La extensión futura se convierta en implementación prematura. **Mitigación:** cubrirla solo como contrato optativo y comprobar que #74 no aparezca como entregado.

## Migration Plan

1. En Apply, auditar los eventos reales posteriores a #70 y localizar los consumidores de `editorial-voice-mapping`, i18n y narración existentes.
2. Añadir la matriz, validador, fixture y registro de discrepancias en las rutas editoriales existentes; integrar únicamente las asociaciones resolubles y conservar fallback para las demás.
3. Ejecutar pruebas unitarias y de navegador local con datos sintéticos, red externa bloqueada, locales contractuales, eventos válidos/missing y navegación por teclado/toque.
4. Si una validación editorial o de audio falla, mantener la fila como discrepancia y el juego con texto; no descargar recursos ni cambiar el estado de la experiencia.
5. Rollback: retirar solo la matriz/fixtures/validadores del candidato y conservar el routing, catálogos, historial, infraestructura y contratos anteriores sin migraciones destructivas.

## Open Questions

No quedan preguntas abiertas que cambien el contrato o el desglose. La disponibilidad efectiva del TSV y los IDs concretos se resolverá con el acceso editorial autorizado o su fixture, registrando cualquier error sin bloquear el QA local.
