# Design

## Context

El proposal define el alcance de Request #52 / AI-03. La línea base ya tiene generación determinista, catálogo de Mundo 1, práctica de agrupaciones y minijuegos de sumas/patrones; las specs delta describen el contrato ampliado. La implementación debe seguir siendo HTML/CSS/JS local, conservar el juego invitado y no abrir servicios nuevos. #51 aporta la continuidad previa; #53 integrará el flujo de aventura, por lo que este Change entrega actividades seleccionables sin convertirse en orquestador.

## Goals / Non-Goals

**Goals:**

- Tener una única descripción versionada de familias, plantillas, grados, parámetros, validadores, mecánicas, ayudas, textos y audio IDs.
- Hacer que cada instancia se construya con semilla y versión, sea validable antes de renderizarse y pueda reproducirse en pruebas.
- Encapsular las diferencias de interacción detrás de un contrato común que permita mouse, toque y teclado, con fallback textual y sin castigo.
- Reutilizar los motores y activos actuales, migrar consumidores de las rutas infantiles sustituidas y dejar evidencia de retiro y regresión.
- Mantener aislada la evidencia de práctica respecto de la ronda clásica hasta que #53 cambie explícitamente la orquestación.

**Non-Goals:**

- No implementar ciclos de calentamiento/entrenamiento/cierre, adaptación ni selección narrativa de #53.
- No producir, importar, auditar de nuevo ni reproducir automáticamente el lote de 1.923 MP3; solo conservar IDs/keys para #54 y #60/#61.
- No crear backend, endpoint, base de datos, IA en runtime, STT, micrófono, telemetría nueva, cuenta obligatoria o sincronización.
- No cambiar Pages, DNS, proxy, workflows, URL pública, APIs comunes ni otros repositorios.

## Decisions

### 1. Catálogo declarativo local con contratos de plantilla

Se añadirá un catálogo versionado en el formato local que ya usa el proyecto, con IDs estables y registros separados para familia, objetivo, fase, grado, plantilla, mecánica, validador, pista, feedback, texto y audio ID. Cada plantilla expondrá una interfaz de generación/validación y metadatos de dominio.

Se elige composición declarativa sobre seis motores independientes para evitar duplicar reglas de accesibilidad, feedback y fallback. No se introduce CMS ni JSON remoto: un catálogo local es reproducible, revisable en Git y compatible con el frontend estático.

### 2. Generación por semilla y validación previa

El generador existente seguirá siendo la fuente de aleatoriedad determinista. Recibirá catálogo, versión, semilla, objetivo y configuración; cada familia producirá una instancia candidata y su validador la rechazará o regenerará cuando haya rango inválido, ambigüedad, solución múltiple, negativos o distractores insuficientes. La selección respetará tablas 1–10 y `a×b = a grupos de b`.

Se prefiere regeneración acotada y determinista a filtros aleatorios posteriores: así el mismo input reconstruye el mismo resultado y los fallos de dominio pequeño se pueden enumerar y justificar. Las plantillas con espacio exhaustivo declararán esa condición en el catálogo.

### 3. Adaptadores de mecánica con alternativa equivalente

Las mecánicas de arrastrar, ordenar, conectar, construir, seleccionar, revelar y alternar compartirán estado lógico de actividad, solución y feedback. La UI podrá representar la misma operación con controles seleccionables, botones o teclado; no se duplicará la validación matemática por modalidad.

Se reutilizarán los controles y renderizadores existentes donde sean compatibles. Una ruta infantil que deje de ser llamada se retirará en el mismo Change después de migrar sus consumidores; los motores útiles se conservarán y se documentará cualquier compatibilidad técnica legada.

### 4. Separación entre práctica y evaluación

Las instancias del catálogo llevarán procedencia de actividad y modo de práctica/evaluable. Hasta #53, las prácticas usarán el aislamiento existente: reintentos y pistas no modifican estrellas, factores, desbloqueos ni el primer intento de la ronda clásica. El catálogo no implementará la política de avance ni una nueva persistencia remota.

### 5. Texto primero y audio por referencia

Cada instrucción y feedback tendrá texto visible obligatorio y opcionalmente `audio_id`/key. El reproductor actual resolverá los IDs cuando corresponda; un fallo de audio no cambia el estado de la actividad. La disponibilidad física o integridad del lote Drive queda fuera y se reportará únicamente en los cambios de ingestión/QA autorizados.

### 6. Evidencia de calidad local

Las pruebas cubrirán: propiedades de semilla y versión; inventario por familia, grado y plantilla; unicidad, límites, orientación y dominios pequeños; equivalencia de controles; agrupaciones desiguales; fallback de audio/almacenamiento; aislamiento de progreso; el catálogo local único de FOLA (`docs/FOLA_ADVENTURE_CATALOG.json`, `language: "es"`, `clips[].text`) como fuente de producción/QA, la generación y publicación del recurso textual runtime en `js/` o `assets/`; responsive y teclado/toque/clic en navegador real. Las comprobaciones de navegador serán ejecutadas por el executor configurado durante Apply/Verify, no delegadas a validación humana.

## Risks / Trade-offs

- **[Riesgo]** El catálogo puede crecer hasta duplicar reglas entre plantillas. **Mitigación:** contrato común de instancia/validador, registros declarativos y revisión de callers antes de añadir una variante.
- **[Riesgo]** Un dominio pequeño no alcanza diez instancias. **Mitigación:** enumeración exhaustiva declarada y prueba de que no se afirma variedad infinita.
- **[Riesgo]** La integración puede contaminar la ronda clásica o sus métricas. **Mitigación:** modo de práctica explícito, tests de regresión de cuatro preguntas y comprobación de estrellas/desbloqueos sin cambios.
- **[Riesgo]** Un audio ID canónico puede no estar disponible durante QA. **Mitigación:** texto obligatorio, error concreto de reproducción con `language`/ID y ningún bloqueo; `docs/FOLA_ADVENTURE_CATALOG.json` sigue siendo la única fuente textual y de referencias, y el recurso runtime se genera durante el build.
- **[Riesgo]** Reutilizar rutas legadas puede ocultar una dependencia. **Mitigación:** inventario de writers/callers en tareas, migración gradual, búsqueda posterior y E2E después del retiro.
- **[Riesgo]** La cobertura responsive puede confundirse con prueba física de dispositivos. **Mitigación:** navegador local para viewport, foco y controles; cualquier validación física queda como seguimiento post-merge y no bloquea la cobertura automatizable.

## Migration Plan

1. Inventariar módulos, consumidores, plantillas y rutas infantiles actuales; congelar el contrato del catálogo y los IDs técnicos compatibles.
2. Añadir catálogo, generadores y validadores detrás de la entrada local existente, con fixtures sintéticos y sin red.
3. Migrar las prácticas de agrupaciones, sumas, series y patrones; incorporar las familias restantes con sus mecánicas y alternativas accesibles.
4. Migrar textos en el español existente y audio IDs canónicos, y comprobar fallback. Retirar solo las rutas infantiles que ya no tengan consumidores, conservando activos y compatibilidad técnica necesaria.
5. Ejecutar unitarias, integración, E2E de navegador y regresiones; registrar resultados reales, limitaciones y trazabilidad al issue/AI-03.

No hay migración de datos remotos ni despliegue en este Change. El rollback consiste en revertir el commit candidato del Change; antes del retiro se conservarán los activos y se verificará que la ronda clásica siga funcionando.

## Open Questions

Ninguna decisión pendiente cambia las specs, el enfoque o la descomposición. La selección narrativa y adaptación de actividades se resolverá en #53, y la resolución de audio/ingestión en #54/#60/#61.
