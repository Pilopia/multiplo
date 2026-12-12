# Tasks

## 1. Catálogo visual y recursos locales

- [x] 1.1 Inventariar los recursos gráficos versionados de la mascota y seleccionar únicamente los compatibles con gafas, sombrero, zapatos, capa y armadura/traje; verificar que cada selección tenga ruta local, licencia/registro del repositorio y no dependa de otro repositorio o generador externo.
- [x] 1.2 Definir el catálogo visual enlazado a los cinco IDs estables de #72 con slots, anclas por estado visual y orden determinista; verificar con una prueba de contrato que no existan accesorios adicionales ni IDs inventados.
- [x] 1.3 Añadir la validación de recurso ausente, corrupto o incompatible; verificar que la mascota base se conserve y que no se cree un archivo sustituto ficticio.

## 2. Composición y estado seguro

- [x] 2.1 Implementar la composición de una capa sobre cada estado visual existente de Fola usando coordenadas normalizadas y anclas declarativas; verificar expresión, contorno, proporción y ausencia de deformación para los cinco accesorios.
- [x] 2.2 Implementar el orden determinista de capas y la validación de slots/anclas para combinaciones compatibles; verificar una composición combinada de los cinco accesorios y el rechazo de una combinación incompatible conservando la última composición válida.
- [x] 2.3 Conectar la lectura del namespace de perfil activo y validar equipamiento/quitar solo para accesorios desbloqueados; verificar con dos perfiles sintéticos que no se mezclen accesorios, logros, estrellas ni evidencia.
- [x] 2.4 Rechazar accesorios bloqueados, desconocidos o de otro perfil sin mutar el estado visual previo; verificar el estado anterior y el registro de recompensas antes y después de cada solicitud rechazada.
- [x] 2.5 Mantener fallback en memoria y mascota base cuando no sea posible persistir o cargar una capa; verificar que el juego invitado continúe sin prometer persistencia inexistente.

## 3. Responsive, accesibilidad y límites de producto

- [x] 3.1 Verificar que la composición de cada accesorio y una combinación compatible se mantengan legibles en móvil de 360 px, tablet y escritorio sin overflow, recortes ni pérdida de expresión, usando comprobaciones de navegador del executor configurado.
- [x] 3.2 Integrar estados equipado/rechazado con nombres y mensajes semánticos accesibles; verificar interacción por toque, clic y teclado y que el estado no dependa solo de color, movimiento o sonido.
- [x] 3.3 Verificar que no se introduzca pantalla de vestuario, tienda, personaje nuevo, cuenta obligatoria ni bloqueo del juego invitado; comprobar que un perfil sin accesorios puede iniciar y continuar una actividad existente.
- [x] 3.4 Verificar que no se añadan textos, ayudas o claves nuevas fuera de los contratos editoriales `es-419`, `pt-BR` y `en-US`; comprobar fallback textual con audio ausente/silenciado/fallido sin producir MP3, TTS o STT.

## 4. Pruebas locales y entrega trazable

- [x] 4.1 Añadir fixtures deterministas para los cinco accesorios, recursos ausentes, combinaciones compatibles/incompatibles, accesorio bloqueado y dos namespaces; verificar los escenarios de `accessory-layer-composition` con pruebas unitarias/integración.
- [x] 4.2 Ejecutar las comprobaciones E2E de navegador local con red externa bloqueada en móvil, tablet y escritorio; verificar observables de composición, rechazo seguro, accesibilidad, juego invitado y ausencia de pantalla de vestuario, registrando comandos y resultados reales.
- [x] 4.3 Ejecutar los comandos pertinentes declarados en `package.json` y las suites de regresión afectadas con mocks y datos sintéticos; verificar que no se llamen la API pública, recursos externos ni servicios de audio durante QA.
- [x] 4.4 Revisar trazabilidad al Request #73, AI-05, la dependencia integrada de #72 y la sustitución exclusiva del fragmento de #55; verificar que no haya cambios en infraestructura, API, Pages, DNS, workflows, otros repositorios, mini me, #11 ni despliegue, y preparar la evidencia para el PR único del issue.
