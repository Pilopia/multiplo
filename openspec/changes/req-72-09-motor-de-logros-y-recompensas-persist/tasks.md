# Tasks

## 1. Contrato y modelo de recompensas

- [x] 1.1 Inventariar los writers/callers de progreso, historial y eventos confirmados de ciclo de #71, documentar la frontera de este Change y verificar que no se añade una ruta paralela de dominio educativo.
- [x] 1.2 Definir el catálogo versionado con IDs estables para los cinco logros y accesorios autorizados y verificar con una prueba de contrato el orden gafas, sombrero, zapatos, capa y armadura/traje.
- [x] 1.3 Definir el esquema local separado por namespace de perfil para logros, insignias, accesorios, estrellas cosméticas y claves de eventos procesados; verificar migración repetible y preservación de campos desconocidos.

## 2. Motor idempotente y persistencia local

- [x] 2.1 Implementar la evaluación de las cinco condiciones desde eventos confirmados del ciclo y verificar que no use velocidad, audio, estrellas históricas ni renderizados como evidencia.
- [x] 2.2 Implementar el procesamiento idempotente por ID estable de evento y logro, verificando con eventos repetidos que cada recompensa se registra una sola vez.
- [x] 2.3 Integrar lectura/escritura por namespace y recarga/cambio de perfil, verificando aislamiento entre dos perfiles sintéticos y persistencia sin mezclar estados.
- [x] 2.4 Implementar el fallback de almacenamiento ausente, corrupto, bloqueado o sin cuota, verificando continuidad en memoria, aviso honesto y ausencia de llamadas de red.
- [x] 2.5 Verificar que las estrellas históricas, estrellas cosméticas, dominio, evidencia y desbloqueos permanezcan separados y que los desbloqueos existentes no retrocedan.

## 3. Integración de experiencia y regresiones

- [x] 3.1 Conectar la celebración/estado de logro al flujo infantil existente sin crear vestuario visual ni exigir abrirlo, verificando que un niño sin logros accede al contenido completo como invitado.
- [x] 3.2 Añadir o actualizar textos visibles y accesibilidad solo en `es-419`, `pt-BR` y `en-US`, verificando fallback textual con audio silenciado, ausente o fallido sin producir MP3/TTS/STT.
- [x] 3.3 Mantener las reglas existentes de dominio, niveles, historial, prácticas y métricas sin reinterpretar recompensas; verificar regresiones de las suites unitarias afectadas.

## 4. Verificación E2E y entrega trazable

- [x] 4.1 Crear fixtures deterministas para primer ciclo, tres representaciones, refuerzo tras dificultad, patrones en dos ciclos y cinco ciclos variados, verificando cada otorgamiento y su accesorio.
- [x] 4.2 Implementar y ejecutar las comprobaciones de navegador con el executor configurado para recarga, cambio de perfil, repetición del mismo evento, perfil sin logros y almacenamiento fallido en viewport móvil, tablet y escritorio; conservar resultados observables.
- [x] 4.3 Ejecutar los comandos declarados pertinentes de `package.json` con red externa bloqueada y datos sintéticos, registrar comandos/resultados reales y corregir cualquier regresión atribuible al Change.
- [x] 4.4 Verificar trazabilidad del Request #72, dependencia FIFO de #71, sustitución exclusiva del fragmento de #55, un único Change/PR y ausencia de cambios en infraestructura, API, Pages, workflows, otros repositorios o mini me.
