## Context
La hoja Trío sobreescribe la dimensión del fantasma compartido (.mm-drag-ghost) porque la regla .trio-piece no tiene ámbito; la etiqueta wheel-hidden-heading solo se oculta en Ruedas. El método wording y la respuesta positiva de Trío fuerzan evento_acierto_01. El catálogo editorial ES/EN/PT y el paquete Valentina ES contienen las variantes aprobadas, y Manzana contiene cinco animaciones locales respetuosas de reduced motion.

## Goals / Non-Goals
Corregir tres observaciones de #290 con mínimo cambio. No modificar reglas matemáticas, guardar nuevos campos, crear grabaciones, infraestructura o contenido. No editar el candidato #287.

## Decisions
- Acotar la regla de tamaño a #view-trio; conservar el clon en body y su tamaño compartido. El lápiz puede activar además dragstart nativo y perder pointerup; cancelar dragstart únicamente mientras el adaptador táctil/lápiz tenga un gesto activo, dejando el ratón nativo intacto. Compartir selector del título visualmente oculto, manteniendo aria-labelledby.
- Obtener el ordinal de la pregunta del estado local (rondas anteriores, pregunta principal, índices de repaso y final); el ordinal determina las variantes sin afectar el estado persistido. ES usa las tres tomas de Valentina de Manzana; EN/PT, seis tomas editoriales ya disponibles. Mapear texto exacto del manifiesto y conservar la elección al repetir. Los errores no consumen un ordinal.
- Extraer una función utilizable para la decoración ya aprobada; el wrapper de Manzana conserva su guard y la limpieza. Trío llama una vez por respuesta correcta y limpia al avanzar, salir o refrescar idioma.
- Los efectos propios (pío, cascos y eventos de reparto), su orden y cierre permanecen intactos. No introducir nuevas variantes visuales ni sonido.
- Verificar con datos sintéticos, servidor local, bloqueo de red externa, touch/pen/ratón, AX, sonido y reduced-motion, y regresiones de los tres mundos. Integrar la misma suite en el script Staging existente, restringiendo su destino a loopback o el Staging LAN autorizado; sin cambios de workflow.

## Risks / Trade-offs
Una función compartida cambia una frontera utilizada por Manzana: exigir sus regresiones. El fantasma nativo de ratón depende del navegador: medir el clone táctil y probar un drop real de ratón. La numeración se deriva de hechos respondidos, no de orden aleatorio de opciones ni de eventos de render.
