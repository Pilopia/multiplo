# Design

## Context

El contrato existente `editorial-manifest-importer` ya define importación local,
preflight separado, manifiesto por `locale`/`audio_id`, diagnósticos y QA con
fixtures. Este Change completa la aplicación del contrato al lote aprobado de
los tres locales reutilizando los importadores #75–#78. La entrada remota
autorizada es una fuente editorial, no una dependencia del juego ni de las
pruebas locales.

## Goals / Non-Goals

**Goals:**

- Validar de forma determinista la cardinalidad, unicidad, correspondencia y
  formato de los 641 recursos de cada locale.
- Generar un manifiesto auditable con ruta local, bytes y SHA-256, preservando
  los campos ya establecidos por la capability.
- Producir diagnósticos útiles para faltantes, duplicados, vacíos, permisos,
  nombres incompatibles y formato inválido.
- Mantener una prueba positiva y una negativa ejecutables localmente con
  fixtures y red externa bloqueada.

**Non-Goals:**

- Descargar o consultar Drive durante Apply/Verify local, ni incorporar
  credenciales o secretos al repositorio.
- Generar, sintetizar, transcribir, reproducir o reparar audio.
- Cambiar el reproductor, el fallback textual, la UI, la API, infraestructura,
  Pages, workflows o publicación.
- Certificar activos reales a partir de fixtures o de referencias de transporte.

## Decisions

1. **Reutilizar el importador existente y extender su validación.** Se elige
   ampliar #75–#78 porque `editorial-manifest-importer` ya es la fuente de
   contrato y evita una segunda representación de manifiestos. Crear un script
   independiente se rechaza por duplicar reglas de identidad y estado.

2. **Validar por asociación `locale`/`audio_id`, no por nombre global.** La
   identidad del catálogo es el par de locale e ID; así se detectan duplicados,
   colisiones entre idiomas y sustituciones silenciosas. Un conteo global sin
   asociaciones se rechaza porque no prueba la correspondencia con el TSV.

3. **Certificación atómica del lote, diagnóstico completo de filas.** El proceso
   puede producir un informe con todos los errores, pero el estado certificado
   solo se obtiene cuando los 1.923 registros requeridos pasan. Esto conserva
   evidencia accionable sin presentar un catálogo parcial como listo.

4. **Manifiesto determinista sin sobrescritura.** Las entradas se ordenan por
   locale e ID y se calculan bytes/hash desde archivos locales; una reimportación
   equivalente no duplica ni muta originales. Se rechaza normalizar o sustituir
   rutas para ocultar discrepancias.

5. **Fixtures como evidencia explícitamente limitada.** Las pruebas locales
   simulan activos válidos y negativos con red bloqueada. El origen de evidencia
   queda marcado para que un resultado positivo de fixture no se confunda con
   la certificación del lote real.

## Risks / Trade-offs

- **[Riesgo]** El acceso real al TSV o a la carpeta autorizada puede faltar o
  exigir permisos. → Registrar el error exacto y mantener la validación local
  de fixtures sin declarar certificación real.
- **[Riesgo]** Los importadores heredados pueden aceptar conteos parciales o
  duplicados. → Añadir pruebas negativas sobre cada clase de defecto y exigir
  estado de certificación atómico.
- **[Riesgo]** Cambios de nombres o rutas pueden romper consumidores existentes.
  → No sobrescribir originales; producir el manifiesto como salida versionada y
  verificar compatibilidad con el esquema existente.
- **[Riesgo]** Validar MP3 con una detección superficial puede aceptar bytes
  inválidos. → Mantener la comprobación de formato/decodificación del importador
  existente y cubrir un fixture inválido.

## Migration Plan

1. Implementar los cambios en el importador y sus fixtures dentro del Change.
2. Ejecutar pruebas unitarias/contrato y validación local con red externa
   bloqueada; guardar comandos y resultados en la evidencia de Verify.
3. Revisar el manifiesto generado y los diagnósticos sin publicar ni desplegar.
4. Si la implementación debe revertirse, retirar únicamente el delta del
   importador y sus pruebas; conservar los manifiestos/activos históricos y no
   ejecutar migraciones de datos.
