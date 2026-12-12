# Tasks

## 1. Preparar el slice editorial es-419

- [x] 1.1 Confirmar en el tooling y fixtures derivados de #75 que la entrada del Change está limitada a `es-419`, al TSV canónico y a la carpeta MP3 aprobada; verificar con una prueba de alcance que no se procesan otros locales ni se vuelve a contar el lote de 1.923 recursos.
- [x] 1.2 Añadir o ajustar fixtures sintéticos mínimos para recurso válido, ausente, corrupto, hash incorrecto, duración/ruta inválida y asociación ambigua; verificar que no contienen datos infantiles reales ni requieren red.

## 2. Completar importación y manifiesto

- [x] 2.1 Extender el importador reutilizado de #75 para validar por recurso `locale`, `audio_id`, texto, contexto, decodificación, SHA-256, bytes, duración, formato y ruta; verificar entradas válidas y diagnósticos individuales con URL, ID, locale y error.
- [x] 2.2 Implementar el resultado de pendientes y estado no certificado para recursos ausentes o corruptos, conservando el texto español y sin fallback de idioma, sustitutos, TTS/STT ni afirmaciones de escucha; verificar escenarios de recurso inválido e integración incompleta.
- [x] 2.3 Verificar idempotencia, orden y serialización del manifiesto sin duplicar claves `locale:audio_id` ni sobrescribir originales; ejecutar dos importaciones con los mismos bytes y comparar manifiestos y hashes de entrada.
- [x] 2.4 Verificar preflight separado para TSV y MP3 y evidencia de fixture frente a transporte real, con red externa bloqueada; registrar el bloqueo concreto y comprobar que el resultado no certifica acceso no confirmado.

## 3. Conectar mapeo y resolver es-419

- [x] 3.1 Integrar la resolución del manifiesto validado con la matriz editorial conservando `audio_id`, texto y contexto de la fila `es-419`; verificar que una asociación correcta resuelve únicamente el recurso solicitado.
- [x] 3.2 Añadir la guardia de locale para que este Change no modifique ni use `pt-BR`, `en-US` u otro locale como sustituto; verificar solicitudes no españolas y recursos españoles ausentes.
- [x] 3.3 Conectar el resolver local inyectable al reproductor sin fetch ni ruta inventada, preservando texto, invitado, navegación, cancelación y ausencia de reintentos agresivos; verificar fallo controlado con URL, ID, locale y error.
- [x] 3.4 Mantener aislamiento ante nueva solicitud, cambio de ruta/locale y callbacks tardíos; verificar que existe como máximo una reproducción activa y que un callback cancelado no altera el estado vigente.

## 4. QA local y evidencia de entrega

- [x] 4.1 Añadir pruebas unitarias del importador, manifiesto, mapeo y reproductor para todos los escenarios deltas, ejecutarlas con `node --test` y registrar comandos y códigos de salida reales.
- [x] 4.2 Implementar y ejecutar el recorrido E2E en Chromium configurado contra servidor local, incluyendo recurso `es-419` disponible/ausente, controles, fallback textual y viewport responsive; verificar que no hay solicitudes externas.
- [x] 4.3 Ejecutar las regresiones declaradas pertinentes de #75, #71 y #69, confirmar que el juego invitado y la navegación siguen funcionales, y registrar cualquier bloqueo sin declararlo como completado.
- [x] 4.4 Revisar el diff para confirmar que solo se modifican archivos del Change autorizado, no se tocan Pages/DNS/Cloudflare/workflows/API/otros repositorios/mini me, no se despliega y la evidencia identifica el candidato y el PR del issue #76.
