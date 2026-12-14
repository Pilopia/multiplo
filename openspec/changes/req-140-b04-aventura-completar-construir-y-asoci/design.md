# Design

## Context

La actividad de agrupaciones ya vive dentro de Aventura y dispone de controles reutilizables, representación de grupos, guía textual y fallback local. Este Change extiende únicamente la familia de sumas repetidas para cubrir B04; conserva el contrato de práctica no evaluable, la semántica `a×b = a grupos de b`, los factores 1–10 y la ausencia de servicios externos.

## Goals / Non-Goals

**Goals:**

- Representar completar, construir y asociar como tres estados de interacción distinguibles.
- Derivar la corrección de la acción actual del niño y del estado visible, no de campos de respuesta inyectados en el payload.
- Compartir presentación, feedback, controles accesibles y navegación con Aventura.
- Probar una negativa previa al cambio y una positiva posterior en unidad/contrato, además de un recorrido E2E de navegador desde la entrada normal.

**Non-Goals:**

- No cambiar la ronda clásica, el progreso evaluable, el catálogo de otras familias, la API, la publicación o la infraestructura.
- No añadir audio, backend, telemetría, cuentas ni dependencia de red.
- No usar automatización E2E que invoque directamente validadores o sustituya las acciones visibles del niño.

## Decisions

1. **Modelo explícito por variante.** El payload describirá objetivo, variante y estado inicial; el estado interactivo conservará términos elegidos/construidos y producto seleccionado. Se elige frente a inferir la variante desde el número de opciones, porque evita que completar, construir y asociar compartan accidentalmente el mismo validador.

2. **Validadores separados y basados en estado.** Completar compara el sumando elegido con el único hueco; construir comprueba cantidad de términos, igualdad, grupos y total; asociar compara el producto elegido con la suma visible. Se descarta aceptar un `answer` del payload como resultado, porque no demuestra la acción del niño y permitió el riesgo H-PED-03.

3. **Controles existentes con una capa de acciones semánticas.** Las variantes reutilizarán la tarjeta, foco, botones y feedback de Aventura; añadirán únicamente acciones visibles para seleccionar, añadir término, quitar término y comprobar. Teclado y clic/toque actualizarán el mismo estado lógico.

4. **Evidencia de pruebas en dos niveles.** La unidad/contrato cubrirá semillas y negativos/positivos de cada validador. La E2E navegará desde `Jugar`/`Continuar`, actuará sobre botones y campos visibles y comprobará feedback y retorno. El servidor local se ejecutará con red externa bloqueada; la configuración podrá aceptar `MULTIPLO_STAGING_URL` para la etapa post-PR1 sin usar staging previo al merge.

5. **Aislamiento de progreso.** El resultado se etiquetará como práctica de Aventura y seguirá fuera de dominio, estrellas y desbloqueos. Esto mantiene la frontera entre la actividad contextual y las cuatro preguntas evaluables.

## Risks / Trade-offs

- [Risk] Los tres estados pueden compartir selectores o etiquetas y hacer que la E2E compruebe la variante equivocada → usar identificadores/roles visibles por variante y aserciones de representación, no selectores internos de funciones.
- [Risk] Un cambio en el generador puede alterar rondas históricas → conservar el payload/versionado existente para planes anteriores y ejecutar regresiones de la ronda clásica.
- [Risk] La evidencia visual requerida no puede quedar acreditada solo por pruebas unitarias → registrar captura o clip del recorrido E2E en Verify, junto con SHA, comandos y resultados.
- [Risk] Fallo de audio o almacenamiento interrumpa el flujo → mantener texto, memoria temporal y navegación como rutas primarias de degradación.

## Migration Plan

No hay migración de datos ni despliegue autorizado en este Change. Durante Apply se implementarán las variantes detrás del catálogo local existente; Verify ejecutará pruebas locales antes de PR1. Tras la integración de PR1, `e2e-staging` podrá ejecutar el mismo recorrido sobre el SHA desplegado por CI; si falla, no se avanza a PR2 ni a Pages.
